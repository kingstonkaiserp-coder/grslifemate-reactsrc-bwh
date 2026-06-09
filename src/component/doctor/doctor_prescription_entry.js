import React, { useEffect, useState } from "react";
import {
    Input,
    Button,
    message,
    Row,
    Col,
    Spin,
    Card,
    Form,
    Select,
    DatePicker,
    Modal,
    Table as AntTable,
    Tag,
} from "antd";
import axios from "axios";
import moment from "moment";
import { BASE_URL, NODE_BASE_URL, PUBLIC_URL } from "../../App";
import { useNavigate, useParams } from "react-router-dom";
import {
    SaveOutlined,
    PrinterOutlined,
    HistoryOutlined,
    PlusOutlined,
    DeleteOutlined,
    ReloadOutlined,
    AudioOutlined,
} from "@ant-design/icons";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import PharmacyBillModal from "../Pharmacy/bills_view";

const { TextArea } = Input;
const { Option } = Select;

const parseFrequency = (freqStr) => {
    const result = { morning: "", afternoon: "", evening: "", night: "", food: "After Food" };
    if (!freqStr) return result;

    let cleanedStr = freqStr;
    if (freqStr.toLowerCase().includes("before food")) {
        result.food = "Before Food";
        cleanedStr = freqStr.replace(/\(?before food\)?/gi, "").trim();
    } else if (freqStr.toLowerCase().includes("after food")) {
        result.food = "After Food";
        cleanedStr = freqStr.replace(/\(?after food\)?/gi, "").trim();
    } else {
        result.food = "After Food";
    }

    // Clean up spaces around hyphens/slashes
    let standardized = cleanedStr.replace(/\s*([-+/])\s*/g, "$1");
    // Replace remaining spaces or slashes with hyphens
    standardized = standardized.replace(/\//g, "-").replace(/ +/g, "-");

    const parts = standardized.split("-");
    if (parts.length === 3) {
        result.morning = parts[0] || "";
        result.afternoon = parts[1] || "";
        result.night = parts[2] || "";
        result.evening = "";
    } else if (parts.length === 4) {
        result.morning = parts[0] || "";
        result.afternoon = parts[1] || "";
        result.evening = parts[2] || "";
        result.night = parts[3] || "";
    } else {
        result.morning = cleanedStr;
    }
    return result;
};

const serializeFrequency = (morning, afternoon, evening, night, food) => {
    if (!morning && !afternoon && !evening && !night && !food) return "";

    // Always output 4 parts (M-A-E-N) so that evening is never lost or compressed
    const freqParts = [morning || "0", afternoon || "0", evening || "0", night || "0"];
    const freqBase = freqParts.join("-");
    if (food && food !== "N/A" && food !== "") {
        return `${freqBase} (${food})`;
    }
    return freqBase;
};

const parseDuration = (durationStr) => {
    const result = { value: "", unit: "Days" };
    if (!durationStr) return result;

    const parts = durationStr.trim().split(/\s+/);
    if (parts.length >= 2) {
        result.value = parts[0] || "";
        const rawUnit = parts[1].toLowerCase();
        if (rawUnit.startsWith("day")) result.unit = "Days";
        else if (rawUnit.startsWith("hour")) result.unit = "Hours";
        else if (rawUnit.startsWith("week")) result.unit = "Weeks";
        else if (rawUnit.startsWith("month")) result.unit = "Months";
        else result.unit = parts[1];
    } else {
        const match = durationStr.trim().match(/^(\d+)\s*(.*)$/);
        if (match) {
            result.value = match[1];
            const rawUnit = match[2].toLowerCase();
            if (rawUnit.startsWith("day")) result.unit = "Days";
            else if (rawUnit.startsWith("hour")) result.unit = "Hours";
            else if (rawUnit.startsWith("week")) result.unit = "Weeks";
            else if (rawUnit.startsWith("month")) result.unit = "Months";
            else if (match[2]) result.unit = match[2];
            else result.unit = "Days";
        } else {
            result.value = durationStr;
            result.unit = "Days";
        }
    }
    return result;
};

const serializeDuration = (value, unit) => {
    if (!value) return "";
    return `${value} ${unit}`;
};

const DoctorPrescriptionEntry = () => {
    const navigate = useNavigate();
    const { patient_id, visit_id } = useParams();
    const [form] = Form.useForm();

    const [loading, setLoading] = useState(false);
    const [patientInfo, setPatientInfo] = useState(null);
    const [medicines, setMedicines] = useState([
        { medicine_code: "", medicine_name: "", dosage: "", frequency: "", duration: "" },
    ]);
    const [medicineOptions, setMedicineOptions] = useState([]);
    const [labTests, setLabTests] = useState([]);
    const [selectedLabTests, setSelectedLabTests] = useState([]);
    const [historyModal, setHistoryModal] = useState(false);
    const [previousVisits, setPreviousVisits] = useState([]);

    const [medicinesBills, setMedicinesBills] = useState([]);
    const [billsModal, setBillsModal] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [billData, setBillData] = useState(null);

    const [labBills, setLabBills] = useState([]);
    const [labBillsModal, setLabBillsModal] = useState(false);

    const [xrayList, setXrayList] = useState([]);
    const [xrayModal, setXrayModal] = useState(false);
    const [xrayNotes, setXrayNotes] = useState([]);
    const [xrayNotesModal, setXrayNotesModal] = useState(false);
    const [xrayLoading, setXrayLoading] = useState(false);

    const [focusedInput, setFocusedInput] = useState(null);

    const labTestValues = React.useMemo(() => {
        return selectedLabTests.map(test => typeof test === 'string' ? test : (test.test_code || test.id));
    }, [selectedLabTests]);

    const [viewRecordModal, setViewRecordModal] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);

    const handleViewPrescriptionRecord = (record) => {
        setSelectedRecord(record);
        setViewRecordModal(true);
    };

    const handleInvoiceMedicines = () => { };

    const doctorId = localStorage.getItem("emp_id");
    const doctorName = localStorage.getItem("name");

    const [listeningField, setListeningField] = useState(null);
    const [recognition, setRecognition] = useState(null);
    const activeFieldRef = React.useRef(null);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.log("Speech recognition not supported in this browser.");
            return;
        }

        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = false;
        rec.lang = "en-US";

        rec.onstart = () => {
            console.log("Speech recognition started");
        };

        rec.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            if (event.error !== "no-speech") {
                message.error(`Speech recognition error: ${event.error}`);
            }
            setListeningField(null);
        };

        rec.onend = () => {
            console.log("Speech recognition ended");
            setListeningField(null);
        };

        setRecognition(rec);

        return () => {
            rec.abort();
        };
    }, []);

    const handleListen = (fieldName) => {
        if (!recognition) {
            message.warning("Speech recognition is not supported in this browser.");
            return;
        }

        if (listeningField === fieldName) {
            recognition.stop();
            setListeningField(null);
            activeFieldRef.current = null;
        } else {
            if (listeningField) {
                recognition.stop();
            }
            activeFieldRef.current = fieldName;
            setListeningField(fieldName);

            recognition.onresult = (event) => {
                let finalTranscript = "";
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript + " ";
                    }
                }
                const currentField = activeFieldRef.current;
                if (currentField && finalTranscript) {
                    const currentText = form.getFieldValue(currentField) || "";
                    form.setFieldsValue({
                        [currentField]: currentText ? `${currentText.trim()} ${finalTranscript.trim()}` : finalTranscript.trim()
                    });
                }
            };

            recognition.start();
        }
    };

    // Fetch patient information
    const fetchPatientInfo = async () => {
        try {
            setLoading(true);
            const res = await axios.get(
                `${NODE_BASE_URL}/doctor/patient_info/${patient_id}/${visit_id}`
            );
            setPatientInfo(res.data.patient);

            // Load master data for dropdowns
            if (res.data.masterData) {
                setMedicineOptions(res.data.masterData.allMedicines || []);
                setLabTests(res.data.masterData.allLabTests || []);
            }

            // If prescription exists, populate form
            if (res.data.prescription) {
                const prescription = res.data.prescription;
                form.setFieldsValue({
                    symptoms: prescription.symptoms,
                    hopi: prescription.hopi,
                    diagnosis: prescription.diagnosis,
                    bp: prescription.bp,
                    pulse: prescription.pulse,
                    temperature: prescription.temperature,
                    weight: prescription.weight,
                    diet_advice: prescription.diet_advice,
                    rest_advice: prescription.rest_advice,
                    next_visit_date: prescription.next_visit_date
                        ? moment(prescription.next_visit_date)
                        : null,
                });

                if (prescription.medicines && prescription.medicines.length > 0) {
                    setMedicines(prescription.medicines);
                }

                if (prescription.lab_tests && prescription.lab_tests.length > 0) {
                    setSelectedLabTests(prescription.lab_tests);
                }
            }
        } catch (error) {
            message.error("Failed to load patient information");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch medicine master for autocomplete
    const searchMedicine = async (searchText) => {
        if (!searchText || searchText.length < 2) {
            setMedicineOptions([]);
            return;
        }
        try {
            const res = await axios.get(
                `${NODE_BASE_URL}/doctor/medicine_search?query=${searchText}`
            );
            setMedicineOptions(res.data.medicines || []);
        } catch (error) {
            console.error("Medicine search failed", error);
        }
    };

    // Fetch previous history
    const fetchPreviousHistory = async () => {
        try {
            setLoading(true);
            const res = await axios.get(
                `${NODE_BASE_URL}/doctor/patient_history/${patient_id}`
            );
            setPreviousVisits(res.data.history || []);
            setHistoryModal(true);
        } catch (error) {
            message.error("Failed to load patient history");
        } finally {
            setLoading(false);
        }
    };


    const fetchMedicinesBills = async () => {
        try {
            setLoading(true);
            const res = await axios.post(
                `${NODE_BASE_URL}/pharmacy/getCustomerBillsList/getCustomerBillsList`,
                {
                    patient_id: patient_id,
                }
            );
            setMedicinesBills(res.data.bills_list || res.data.history || []);
            setHistoryModal(true);
        } catch (error) {
            message.error("Failed to load patient history");
        } finally {
            setLoading(false);
        }
    }

    const labBillList = async () => {
        try {
            setLoading(true);
            const res = await axios.post(
                `${NODE_BASE_URL}/doctor/lab_test_report`,
                {
                    patient_id: patient_id,
                }
            );
            setLabBills(res.data.lab_test_report);
            // setLabBillsModal(true);
        } catch (error) {
            message.error("Failed to load patient history");
        } finally {
            setLoading(false);
        }
    }

    const handleLastLabReportClick = async () => {
        try {
            setLoading(true);
            const res = await axios.post(
                `${NODE_BASE_URL}/doctor/lab_test_report`,
                { patient_id: patient_id }
            );
            const list = res.data.lab_test_report || [];
            if (list.length > 0) {
                const sorted = [...list].sort((a, b) => {
                    const numA = parseInt(a.lab_report_id?.toString().replace(/\D/g, "")) || 0;
                    const numB = parseInt(b.lab_report_id?.toString().replace(/\D/g, "")) || 0;
                    if (numA !== numB) {
                        return numB - numA;
                    }
                    return b.lab_report_id?.toString().localeCompare(a.lab_report_id?.toString() || "") || 0;
                });
                const latest = sorted[0];
                window.open(`${PUBLIC_URL}/total_lab_print/${latest.lab_report_id}`, '_blank');
            } else {
                message.warning("No lab test reports found for this patient");
            }
        } catch (error) {
            message.error("Failed to load lab reports");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleLastMedicineBillClick = async () => {
        try {
            setLoading(true);
            const res = await axios.post(
                `${NODE_BASE_URL}/pharmacy/getCustomerBillsList/getCustomerBillsList`,
                { patient_id: patient_id }
            );
            const list = res.data.bills_list || res.data.history || [];
            if (list.length > 0) {
                const sorted = [...list].sort((a, b) => {
                    const numA = parseInt(a.id?.toString().replace(/\D/g, "")) || 0;
                    const numB = parseInt(b.id?.toString().replace(/\D/g, "")) || 0;
                    if (numA !== numB) {
                        return numB - numA;
                    }
                    return b.id?.toString().localeCompare(a.id?.toString() || "") || 0;
                });
                const latest = sorted[0];
                handleViewBill(latest.id);
            } else {
                message.warning("No medicine bills found for this patient");
            }
        } catch (error) {
            message.error("Failed to load medicine bills");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchXrayList = async () => {
        try {
            setLoading(true);
            const res = await axios.get(
                `${NODE_BASE_URL}/doctor/patient_xray_list/${patient_id}`
            );
            setXrayList(res.data.xray_list || []);
            setXrayModal(true);
        } catch (error) {
            message.error("Failed to load patient xray list");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchXrayNotes = async (bill_id, description) => {
        try {
            setXrayLoading(true);
            const res = await axios.post(
                `${NODE_BASE_URL}/doctor/xray_notes`,
                { bill_id, description }
            );
            setXrayNotes(res.data.notes || []);
            setXrayNotesModal(true);
        } catch (error) {
            message.error("Failed to load xray notes");
            console.error(error);
        } finally {
            setXrayLoading(false);
        }
    };

    // Refresh form for new data entry
    const handleRefreshForm = () => {
        form.resetFields();
        setMedicines([
            { medicine_code: "", medicine_name: "", dosage: "", frequency: "", duration: "" },
        ]);
        setSelectedLabTests([]);
        message.success("Form cleared for new entry");
    };

    useEffect(() => {
        fetchPatientInfo();
    }, [patient_id, visit_id]);

    // Add medicine row
    const addMedicineRow = () => {
        setMedicines([
            ...medicines,
            { medicine_code: "", medicine_name: "", dosage: "", frequency: "", duration: "" },
        ]);
    };

    // Remove medicine row
    const removeMedicineRow = (index) => {
        const newMedicines = medicines.filter((_, i) => i !== index);
        setMedicines(newMedicines);
    };

    // Update medicine row
    const updateMedicineRow = (index, field, value) => {
        setMedicines(prevMedicines => {
            const newMedicines = [...prevMedicines];
            newMedicines[index] = { ...newMedicines[index], [field]: value };
            return newMedicines;
        });
    };

    // Keyboard Shortcuts Logic
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Navigation: Ctrl + Arrow Keys
            if (e.ctrlKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
                const navElements = document.querySelectorAll(".nav-input");
                const currentElement = document.activeElement;
                const index = Array.from(navElements).findIndex(el =>
                    el === currentElement || el.contains(currentElement)
                );

                if (index !== -1) {
                    e.preventDefault();
                    let nextIndex = e.key === "ArrowRight" ? index + 1 : index - 1;

                    // Circular navigation
                    if (nextIndex >= navElements.length) nextIndex = 0;
                    if (nextIndex < 0) nextIndex = navElements.length - 1;

                    const nextEl = navElements[nextIndex];
                    if (nextEl) {
                        // Handle Ant Design components which might have an internal input
                        const input = nextEl.querySelector("input, textarea") || nextEl;
                        input.focus();
                    }
                }
            }

            // Enter key navigation: focus next input
            if (e.key === "Enter") {
                const currentElement = document.activeElement;
                
                // Let TextArea behave normally (new line on enter)
                if (currentElement && currentElement.tagName === "TEXTAREA") {
                    return;
                }

                // If user is inside a dropdown/select option list, don't hijack enter
                if (currentElement && (currentElement.classList.contains("ant-select-selection-search-input") || currentElement.getAttribute("aria-expanded") === "true")) {
                    return;
                }

                const navElements = document.querySelectorAll(".nav-input");
                const index = Array.from(navElements).findIndex(el =>
                    el === currentElement || el.contains(currentElement)
                );

                if (index !== -1) {
                    e.preventDefault();
                    let nextIndex = index + 1;
                    if (nextIndex < navElements.length) {
                        const nextEl = navElements[nextIndex];
                        if (nextEl) {
                            const input = nextEl.querySelector("input, textarea") || nextEl;
                            input.focus();
                        }
                    }
                }
            }

            // Action Shortcuts: Alt + Key
            if (e.altKey) {
                switch (e.key.toLowerCase()) {
                    case "s": // Save
                        e.preventDefault();
                        form.submit();
                        break;
                    case "p": // Print
                        e.preventDefault();
                        generatePDF();
                        break;
                    case "a": // Add Medicine
                        e.preventDefault();
                        addMedicineRow();
                        break;
                    case "h": // History
                        e.preventDefault();
                        fetchPreviousHistory();
                        fetchMedicinesBills();
                        labBillList();
                        break;
                    case "c": // Clear
                        e.preventDefault();
                        handleRefreshForm();
                        break;
                    default:
                        break;
                }
            }

            // Function Keys
            if (e.key === "F10") {
                e.preventDefault();
                form.submit();
            }
            if (e.key === "F12") {
                e.preventDefault();
                generatePDF();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [form, medicines, selectedLabTests, patientInfo]);

    // Save prescription
    const handleSavePrescription = async (values) => {
        try {
            setLoading(true);

            // Validate at least one medicine
            const validMedicines = medicines.filter((m) => m.medicine_name.trim() !== "");
            if (validMedicines.length === 0) {
                message.warning("Please add at least one medicine");
                setLoading(false);
                return;
            }

            const prescriptionData = {
                visit_id,
                patient_id,
                doctor_id: doctorId,
                doctor_name: doctorName,
                symptoms: values.symptoms,
                hopi: values.hopi,
                diagnosis: values.diagnosis,
                bp: values.bp,
                pulse: values.pulse,
                temperature: values.temperature,
                weight: values.weight,
                medicines: validMedicines,
                lab_tests: selectedLabTests,
                diet_advice: values.diet_advice,
                rest_advice: values.rest_advice,
                next_visit_date: values.next_visit_date
                    ? values.next_visit_date.format("YYYY-MM-DD")
                    : null,
            };

            const res = await axios.post(
                `${NODE_BASE_URL}/doctor/save_prescription`,
                prescriptionData
            );

            Swal.fire({
                icon: "success",
                title: "Success",
                text: "Prescription saved successfully!",
            });
            form.resetFields();
            setMedicines([
                { medicine_code: "", medicine_name: "", dosage: "", frequency: "", duration: "" },
            ]);
            setSelectedLabTests([]);
            navigate(-1);
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Failed to save prescription",
            });
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Generate PDF
    const generatePDF = async (includeSymptoms = true) => {
        try {
            const values = form.getFieldsValue();

            // Validate form
            await form.validateFields();

            // Validate at least one medicine
            const validMedicines = medicines.filter((m) => m.medicine_name.trim() !== "");
            if (validMedicines.length === 0) {
                message.warning("Please add at least one medicine");
                return;
            }

            setLoading(true);

            // Save prescription first
            const prescriptionData = {
                visit_id,
                patient_id,
                doctor_id: doctorId,
                doctor_name: doctorName,
                symptoms: values.symptoms,
                hopi: values.hopi,
                diagnosis: values.diagnosis,
                bp: values.bp,
                pulse: values.pulse,
                temperature: values.temperature,
                weight: values.weight,
                medicines: validMedicines,
                lab_tests: selectedLabTests,
                diet_advice: values.diet_advice,
                rest_advice: values.rest_advice,
                next_visit_date: values.next_visit_date
                    ? values.next_visit_date.format("YYYY-MM-DD")
                    : null,
            };

            await axios.post(
                `${NODE_BASE_URL}/doctor/save_prescription`,
                prescriptionData
            );

            // Generate PDF after successful save
            const doc = new jsPDF();

            // Header
            doc.setFontSize(18);
            doc.setFont("helvetica", "bold");
            doc.text("Bishop Walsh Memorial Hospital", 105, 15, { align: "center" });

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text("Thanneerpandal, Thadagam, Coimbatore -641108", 105, 22, { align: "center" });
            doc.text("PH No: 0422-2967607 | walshhospital@gmail.com", 105, 28, {
                align: "center",
            });

            doc.setLineWidth(0.5);
            doc.line(10, 32, 200, 32);

            // Patient Info
            doc.setFontSize(11);
            doc.setFont("helvetica", "bold");
            doc.text(`Patient Name: ${patientInfo?.first_name || ""} ${patientInfo?.last_name || ""}`, 10, 40);
            doc.text(`Age/Gender: ${patientInfo?.age || "N/A"} / ${patientInfo?.gender || "N/A"}`, 10, 46);
            doc.text(`Patient ID: ${patient_id}`, 10, 52);
            doc.text(`Doctor: Dr. ${doctorName}`, 140, 40);
            doc.text(`Date: ${moment().format("DD-MM-YYYY")}`, 140, 46);
            doc.text(`Visit ID: ${visit_id}`, 140, 52);

            doc.line(10, 56, 200, 56);

            let yPos = 64;

            const checkPageBreak = (currentYPos, addAmount = 0) => {
                if (currentYPos + addAmount > 280) {
                    doc.addPage();
                    return 20;
                }
                return currentYPos;
            };

            // Clinical Findings
            yPos = checkPageBreak(yPos, 20);
            doc.setFont("helvetica", "bold");
            doc.text("Clinical Findings:", 10, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");
            doc.text(`BP: ${values.bp || "N/A"}  |  Pulse: ${values.pulse || "N/A"}  |  Temp: ${values.temperature || "N/A"}  |  Weight: ${values.weight || "N/A"}`, 10, yPos);
            yPos += 8;

            // Symptoms
            yPos = checkPageBreak(yPos, 10);
            doc.setFont("helvetica", "bold");
            doc.text("Symptoms:", 10, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");
            const symptomsText = doc.splitTextToSize(values.symptoms || "N/A", 180);
            symptomsText.forEach(line => {
                yPos = checkPageBreak(yPos, 5);
                doc.text(line, 10, yPos);
                yPos += 5;
            });
            yPos += 4;

            // HOPI
            if (includeSymptoms) {
                yPos = checkPageBreak(yPos, 10);
                doc.setFont("helvetica", "bold");
                doc.text("HOPI:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                const hopiText = doc.splitTextToSize(values.hopi || "N/A", 180);
                hopiText.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 10, yPos);
                    yPos += 5;
                });
                yPos += 4;
            }

            // Diagnosis
            yPos = checkPageBreak(yPos, 10);
            doc.setFont("helvetica", "bold");
            doc.text("Diagnosis:", 10, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");
            const diagnosisText = doc.splitTextToSize(values.diagnosis || "N/A", 180);
            diagnosisText.forEach(line => {
                yPos = checkPageBreak(yPos, 5);
                doc.text(line, 10, yPos);
                yPos += 5;
            });
            yPos += 4;

            yPos = checkPageBreak(yPos, 6);
            doc.line(10, yPos, 200, yPos);
            yPos += 6;

            // Rx (Medicines)
            yPos = checkPageBreak(yPos, 10);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(12);
            doc.text("Rx:", 10, yPos);
            yPos += 6;

            doc.setFontSize(10);
            autoTable(doc, {
                startY: yPos,
                head: [['S.No', 'Medicine Name', 'Dosage', 'Frequency', 'Duration']],
                body: validMedicines.map((med, index) => [
                    index + 1,
                    med.medicine_name,
                    med.dosage || "-",
                    med.frequency || "-",
                    med.duration || "-"
                ]),
                theme: 'grid',
                headStyles: { fillColor: [245, 245, 245], textColor: [0, 0, 0], fontStyle: 'bold' },
                columnStyles: {
                    0: { cellWidth: 12 },
                    1: { cellWidth: 'auto' },
                    2: { cellWidth: 25 },
                    3: { cellWidth: 30 },
                    4: { cellWidth: 25 }
                },
                margin: { left: 10, right: 10 },
                styles: { fontSize: 9 }
            });

            yPos = doc.lastAutoTable.finalY + 10;

            yPos += 4;
            yPos = checkPageBreak(yPos, 6);
            doc.line(10, yPos, 200, yPos);
            yPos += 6;

            // Lab Tests
            if (selectedLabTests.length > 0) {
                yPos = checkPageBreak(yPos, 10);
                doc.setFont("helvetica", "bold");
                doc.text("Lab Tests:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                selectedLabTests.forEach((test) => {
                    yPos = checkPageBreak(yPos, 5);
                    const testName = typeof test === 'string' ? test : (test.test_name || test.name || "Unknown");
                    doc.text(`• ${testName}`, 15, yPos);
                    yPos += 5;
                });
                yPos += 4;
                yPos = checkPageBreak(yPos, 6);
                doc.line(10, yPos, 200, yPos);
                yPos += 6;
            }

            // Advice
            yPos = checkPageBreak(yPos, 10);
            doc.setFont("helvetica", "bold");
            doc.text("Advice:", 10, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");
            if (values.diet_advice) {
                const dietText = doc.splitTextToSize(`Diet: ${values.diet_advice}`, 180);
                dietText.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 15, yPos);
                    yPos += 5;
                });
            }
            if (values.rest_advice) {
                const restText = doc.splitTextToSize(`Rest: ${values.rest_advice}`, 180);
                restText.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 15, yPos);
                    yPos += 5;
                });
            }
            if (values.next_visit_date) {
                yPos = checkPageBreak(yPos, 5);
                doc.text(
                    `Next Visit: ${values.next_visit_date.format("DD-MM-YYYY")}`,
                    15,
                    yPos
                );
                yPos += 5;
            }

            yPos += 10;
            yPos = checkPageBreak(yPos, 10);
            doc.line(10, yPos, 200, yPos);
            yPos += 10;

            // Doctor Signature
            yPos = checkPageBreak(yPos, 15);
            doc.setFont("helvetica", "bold");
            doc.text(`Dr. ${doctorName}`, 140, yPos);
            doc.setFont("helvetica", "normal");
            doc.text("Doctor Signature", 140, yPos + 5);

            // Save PDF
            doc.save(`Prescription_${patient_id}_${visit_id}_${includeSymptoms ? "Doctor" : "Patient"}.pdf`);

            Swal.fire({
                icon: "success",
                title: "Success",
                text: "Prescription saved and PDF downloaded successfully!",
            });
        } catch (error) {
            console.error("PDF Generation Error:", error);
            Swal.fire({
                icon: "error",
                title: "Error",
                text: error.response?.data?.error || "Failed to generate PDF",
            });
        } finally {
            setLoading(false);
        }
    };

    const generatePrescriptionPDF = (record, includeSymptoms = true) => {
        if (!record) return;

        try {
            const doc = new jsPDF();

            // Header
            doc.setFontSize(18);
            doc.setFont("helvetica", "bold");
            doc.text("Bishop Walsh Memorial Hospital", 105, 15, { align: "center" });

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text("Thanneerpandal, Thadagam, Coimbatore -641108", 105, 22, { align: "center" });
            doc.text("PH No: 0422-2967607 | walshhospital@gmail.com", 105, 28, {
                align: "center",
            });

            doc.setLineWidth(0.5);
            doc.line(10, 32, 200, 32);

            // Patient Info
            doc.setFontSize(11);
            doc.setFont("helvetica", "bold");
            doc.text(`Patient Name: ${patientInfo?.first_name || ""} ${patientInfo?.last_name || ""}`, 10, 40);
            doc.text(`Age/Gender: ${patientInfo?.age || "N/A"} / ${patientInfo?.gender || "N/A"}`, 10, 46);
            doc.text(`Patient ID: ${patient_id}`, 10, 52);
            doc.text(`Doctor: Dr. ${record.doctor_name || doctorName}`, 140, 40);
            doc.text(`Date: ${moment(record.visit_date).format("DD-MM-YYYY")}`, 140, 46);
            doc.text(`Visit ID: ${record.visit_id}`, 140, 52);

            doc.line(10, 56, 200, 56);

            let yPos = 64;

            const checkPageBreak = (currentYPos, addAmount = 0) => {
                if (currentYPos + addAmount > 280) {
                    doc.addPage();
                    return 20;
                }
                return currentYPos;
            };

            // Clinical Findings
            yPos = checkPageBreak(yPos, 20);
            doc.setFont("helvetica", "bold");
            doc.text("Clinical Findings:", 10, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");
            doc.text(`BP: ${record.bp || "N/A"}  |  Pulse: ${record.pulse || "N/A"}  |  Temp: ${record.temperature || "N/A"}  |  Weight: ${record.weight || "N/A"}`, 10, yPos);
            yPos += 8;

            // Symptoms
            yPos = checkPageBreak(yPos, 10);
            doc.setFont("helvetica", "bold");
            doc.text("Symptoms:", 10, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");
            const symptomsText = doc.splitTextToSize(record.symptoms || "N/A", 180);
            symptomsText.forEach(line => {
                yPos = checkPageBreak(yPos, 5);
                doc.text(line, 10, yPos);
                yPos += 5;
            });
            yPos += 4;

            // HOPI
            if (includeSymptoms) {
                yPos = checkPageBreak(yPos, 10);
                doc.setFont("helvetica", "bold");
                doc.text("HOPI:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                const hopiText = doc.splitTextToSize(record.hopi || "N/A", 180);
                hopiText.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 10, yPos);
                    yPos += 5;
                });
                yPos += 4;
            }

            // Diagnosis
            yPos = checkPageBreak(yPos, 10);
            doc.setFont("helvetica", "bold");
            doc.text("Diagnosis:", 10, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");
            const diagnosisText = doc.splitTextToSize(record.diagnosis || "N/A", 180);
            diagnosisText.forEach(line => {
                yPos = checkPageBreak(yPos, 5);
                doc.text(line, 10, yPos);
                yPos += 5;
            });
            yPos += 4;

            yPos = checkPageBreak(yPos, 6);
            doc.line(10, yPos, 200, yPos);
            yPos += 6;

            // Rx (Medicines)
            yPos = checkPageBreak(yPos, 10);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(12);
            doc.text("Rx:", 10, yPos);
            yPos += 6;

            doc.setFontSize(10);
            if (record.medicines && record.medicines.length > 0) {
                autoTable(doc, {
                    startY: yPos,
                    head: [['S.No', 'Medicine Name', 'Dosage', 'Frequency', 'Duration']],
                    body: record.medicines.map((med, index) => [
                        index + 1,
                        med.medicine_name,
                        med.dosage || "-",
                        med.frequency || "-",
                        med.duration || "-"
                    ]),
                    theme: 'grid',
                    headStyles: { fillColor: [245, 245, 245], textColor: [0, 0, 0], fontStyle: 'bold' },
                    columnStyles: {
                        0: { cellWidth: 12 },
                        1: { cellWidth: 'auto' },
                        2: { cellWidth: 25 },
                        3: { cellWidth: 30 },
                        4: { cellWidth: 25 }
                    },
                    margin: { left: 10, right: 10 },
                    styles: { fontSize: 9 }
                });
                yPos = doc.lastAutoTable.finalY + 10;
            } else {
                doc.setFont("helvetica", "normal");
                doc.text("No medicines prescribed", 15, yPos);
                yPos += 6;
            }

            yPos += 4;
            yPos = checkPageBreak(yPos, 6);
            doc.line(10, yPos, 200, yPos);
            yPos += 6;

            // Lab Tests
            if (record.lab_tests && record.lab_tests.length > 0) {
                yPos = checkPageBreak(yPos, 10);
                doc.setFont("helvetica", "bold");
                doc.text("Lab Tests:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                record.lab_tests.forEach((test) => {
                    yPos = checkPageBreak(yPos, 5);
                    const testName = typeof test === 'string' ? test : (test.test_name || test.name || "Unknown");
                    doc.text(`• ${testName}`, 15, yPos);
                    yPos += 5;
                });
                yPos += 4;
                yPos = checkPageBreak(yPos, 6);
                doc.line(10, yPos, 200, yPos);
                yPos += 6;
            }

            // Advice
            yPos = checkPageBreak(yPos, 10);
            doc.setFont("helvetica", "bold");
            doc.text("Advice:", 10, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");
            if (record.diet_advice) {
                const dietText = doc.splitTextToSize(`Diet: ${record.diet_advice}`, 180);
                dietText.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 15, yPos);
                    yPos += 5;
                });
            }
            if (record.rest_advice) {
                const restText = doc.splitTextToSize(`Rest: ${record.rest_advice}`, 180);
                restText.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 15, yPos);
                    yPos += 5;
                });
            }
            if (record.next_visit_date) {
                yPos = checkPageBreak(yPos, 5);
                doc.text(
                    `Next Visit: ${moment(record.next_visit_date).format("DD-MM-YYYY")}`,
                    15,
                    yPos
                );
                yPos += 5;
            }

            yPos += 10;
            yPos = checkPageBreak(yPos, 10);
            doc.line(10, yPos, 200, yPos);
            yPos += 10;

            // Doctor Signature
            yPos = checkPageBreak(yPos, 15);
            doc.setFont("helvetica", "bold");
            doc.text(`Dr. ${record.doctor_name || doctorName}`, 140, yPos);
            doc.setFont("helvetica", "normal");
            doc.text("Doctor Signature", 140, yPos + 5);

            // Save PDF
            doc.save(`Prescription_History_${patient_id}_${record.visit_id}_${includeSymptoms ? "Doctor" : "Patient"}.pdf`);
            message.success("PDF generated successfully!");
        } catch (error) {
            console.error("PDF Generation Error:", error);
            message.error("Failed to generate PDF");
        }
    };


    const handleViewBill = (invoice_no) => {
        setShowModal(true);
        setBillData({ invoice_no });
    };

    if (loading) {
        return (
            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "100vh",
                }}
            >
                <Spin size="large" />
            </div>
        );
    }

    return (
        <div className="container" style={{ marginTop: "0px" }}>
            <h3 style={{ textAlign: "center", marginBottom: "10px", color: "#1f1f1fff" }}>
                PRESCRIPTION ENTRY
            </h3>

            {/* Patient Information Card */}
            <Card
                title={<h4 style={{ color: "#b01c01ff" }}>Patient Information</h4>}
                style={{ marginBottom: "10px" }}
                extra={
                    <>
                        <Button
                            type="primary"
                            onClick={handleLastLabReportClick}
                            style={{ marginRight: "8px" }}
                        >
                            Lab Test Report
                        </Button>
                        <Button
                            type="primary"
                            onClick={handleLastMedicineBillClick}
                            style={{ marginRight: "8px" }}
                        >
                            Medicines Bills List
                        </Button>
                        <Button
                            type="primary"
                            onClick={fetchXrayList}
                            style={{ marginRight: "8px" }}
                        >
                            Xray Report
                        </Button>
                        <Button
                            icon={<ReloadOutlined />}
                            onClick={handleRefreshForm}
                            style={{ marginRight: "8px" }}
                            title="Shortcut: Alt + C"
                        >
                            Clear Form (Alt+C)
                        </Button>
                        <Button
                            type="primary"
                            icon={<HistoryOutlined />}
                            onClick={() => { fetchPreviousHistory(); fetchMedicinesBills(); labBillList(); }}
                            title="Shortcut: Alt + H"
                        >
                            Previous History (Alt+H)
                        </Button>
                    </>
                }
            >
                <Row gutter={[16, 16]}>
                    <Col span={6}>
                        <strong>Patient ID:</strong> {patientInfo?.patient_id}
                    </Col>
                    <Col span={6}>
                        <strong>Name:</strong> {patientInfo?.first_name} {patientInfo?.last_name}
                    </Col>
                    <Col span={6}>
                        <strong>Age/Gender:</strong> {patientInfo?.age} / {patientInfo?.gender}
                    </Col>
                    <Col span={6}>
                        <strong>Phone:</strong> {patientInfo?.mobile_number}
                    </Col>
                </Row>
            </Card>

            {/* Prescription Form */}
            <Form form={form} layout="vertical" onFinish={handleSavePrescription}>
                {/* Clinical Section */}
                <Card title={<h5 style={{ color: "#b01c01ff" }}>Clinical Information</h5>} style={{ marginBottom: "10px" }}>
                    <Row gutter={[16, 16]}>
                        <Col span={8}>
                            <Form.Item
                                label={
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                        <span>Symptoms</span>
                                        <Button
                                            type="text"
                                            size="small"
                                            icon={<AudioOutlined style={{ color: listeningField === "symptoms" ? "#ff4d4f" : "#1890ff" }} />}
                                            onClick={() => handleListen("symptoms")}
                                            className={listeningField === "symptoms" ? "listening-pulse" : ""}
                                            title="Voice Dictation"
                                            style={{ display: "flex", alignItems: "center" }}
                                        >
                                            {listeningField === "symptoms" ? <span style={{ color: "#ff4d4f", fontSize: "11px", marginLeft: "4px" }}>Listening...</span> : <span style={{ fontSize: "11px", marginLeft: "4px" }}>Dictate</span>}
                                        </Button>
                                    </div>
                                }
                                name="symptoms"
                                rules={[{ required: true, message: "Please enter symptoms" }]}
                            >
                                <TextArea rows={4} placeholder="Enter symptoms" className="nav-input" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item
                                label={
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                        <span>HOPI</span>
                                        <Button
                                            type="text"
                                            size="small"
                                            icon={<AudioOutlined style={{ color: listeningField === "hopi" ? "#ff4d4f" : "#1890ff" }} />}
                                            onClick={() => handleListen("hopi")}
                                            className={listeningField === "hopi" ? "listening-pulse" : ""}
                                            title="Voice Dictation"
                                            style={{ display: "flex", alignItems: "center" }}
                                        >
                                            {listeningField === "hopi" ? <span style={{ color: "#ff4d4f", fontSize: "11px", marginLeft: "4px" }}>Listening...</span> : <span style={{ fontSize: "11px", marginLeft: "4px" }}>Dictate</span>}
                                        </Button>
                                    </div>
                                }
                                name="hopi"
                            >
                                <TextArea rows={4} placeholder="Enter History of Present Illness (HOPI)" className="nav-input" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item
                                label={
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                        <span>Diagnosis</span>
                                        <Button
                                            type="text"
                                            size="small"
                                            icon={<AudioOutlined style={{ color: listeningField === "diagnosis" ? "#ff4d4f" : "#1890ff" }} />}
                                            onClick={() => handleListen("diagnosis")}
                                            className={listeningField === "diagnosis" ? "listening-pulse" : ""}
                                            title="Voice Dictation"
                                            style={{ display: "flex", alignItems: "center" }}
                                        >
                                            {listeningField === "diagnosis" ? <span style={{ color: "#ff4d4f", fontSize: "11px", marginLeft: "4px" }}>Listening...</span> : <span style={{ fontSize: "11px", marginLeft: "4px" }}>Dictate</span>}
                                        </Button>
                                    </div>
                                }
                                name="diagnosis"
                                rules={[{ required: true, message: "Please enter diagnosis" }]}
                            >
                                <TextArea rows={4} placeholder="Enter diagnosis" className="nav-input" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={6}>
                            <Form.Item label="BP" name="bp">
                                <Input placeholder="120/80" className="nav-input" />
                            </Form.Item>
                        </Col>
                        <Col span={6}>
                            <Form.Item label="Pulse" name="pulse">
                                <Input placeholder="72" className="nav-input" />
                            </Form.Item>
                        </Col>
                        <Col span={6}>
                            <Form.Item label="Temperature" name="temperature">
                                <Input placeholder="98.6°F" className="nav-input" />
                            </Form.Item>
                        </Col>
                        <Col span={6}>
                            <Form.Item label="Weight" name="weight">
                                <Input placeholder="65 kg" className="nav-input" />
                            </Form.Item>
                        </Col>
                    </Row>
                </Card>

                {/* Medicine Section */}
                <Card
                    title={<h5 style={{ color: "#b01c01ff" }}>Medicines (Rx)</h5>}
                    style={{ marginBottom: "10px" }}
                    extra={
                        <Button
                            type="dashed"
                            style={{ color: "#b01c01ff", borderColor: "#b01c01ff" }}
                            icon={<PlusOutlined />}
                            onClick={addMedicineRow}
                            title="Shortcut: Alt + A"
                        >
                            Add Medicine (Alt+A)
                        </Button>
                    }
                >
                    <table className="table table-bordered">
                        <thead>
                            <tr>
                                <th>Medicine Name</th>
                                <th>Dosage</th>
                                <th>Frequency</th>
                                <th>Duration</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {medicines.map((med, index) => (
                                <tr key={index}>
                                    <td>
                                        <Select
                                            showSearch
                                            placeholder="Search medicine"
                                            className="nav-input"
                                            style={{ width: "100%", minWidth: "200px" }}
                                            value={med.medicine_name || undefined}
                                            onSearch={(value) => {
                                                if (value && value !== med.medicine_name) {
                                                    searchMedicine(value);
                                                }
                                            }}
                                            onChange={(value, option) => {
                                                const performUpdate = () => {
                                                    setMedicines(prevMedicines => {
                                                        const newMedicines = [...prevMedicines];
                                                        newMedicines[index] = {
                                                            ...newMedicines[index],
                                                            medicine_name: value,
                                                            medicine_code: option?.key || ""
                                                        };
                                                        return newMedicines;
                                                    });
                                                };

                                                // Check for 0 or -1 stock
                                                if (option?.qty !== undefined && option.qty <= 0) {
                                                    Swal.fire({
                                                        title: "Stock Alert",
                                                        text: "this no stock are you proceed ?",
                                                        icon: "warning",
                                                        showCancelButton: true,
                                                        confirmButtonColor: "#3085d6",
                                                        cancelButtonColor: "#d33",
                                                        confirmButtonText: "Yes, proceed",
                                                        cancelButtonText: "Cancel"
                                                    }).then((result) => {
                                                        if (result.isConfirmed) {
                                                            performUpdate();
                                                        }
                                                    });
                                                } else {
                                                    performUpdate();
                                                }
                                            }}
                                            filterOption={false}
                                        >
                                            {medicineOptions.map((option) => (
                                                <Option
                                                    key={option.medicine_code}
                                                    value={option.name}
                                                    qty={option.qty}
                                                >
                                                    {option.name} {option.qty !== undefined ? `(Stock: ${option.qty})` : ""}
                                                </Option>
                                            ))}
                                        </Select>
                                    </td>
                                    <td>
                                        <Input
                                            placeholder="500mg"
                                            className="nav-input"
                                            value={med.dosage}
                                            onChange={(e) =>
                                                updateMedicineRow(index, "dosage", e.target.value)
                                            }
                                        />
                                    </td>
                                    <td>
                                        <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                                <span style={{ fontSize: "10px", color: "#8c8c8c" }}>M</span>
                                                <Input
                                                    size="small"
                                                    className="nav-input"
                                                    style={{ width: "45px", textAlign: "center" }}
                                                    placeholder="0"
                                                    value={focusedInput?.index === index && focusedInput?.field === "morning" && parseFrequency(med.frequency).morning === "0" ? "" : parseFrequency(med.frequency).morning}
                                                    onFocus={(e) => {
                                                        setFocusedInput({ index, field: "morning" });
                                                        if (parseFrequency(med.frequency).morning !== "0") e.target.select();
                                                    }}
                                                    onBlur={() => setFocusedInput(null)}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        const p = parseFrequency(med.frequency);
                                                        const newFreq = serializeFrequency(val, p.afternoon, p.evening, p.night, p.food);
                                                        updateMedicineRow(index, "frequency", newFreq);
                                                    }}
                                                />
                                            </div>
                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                                <span style={{ fontSize: "10px", color: "#8c8c8c" }}>A</span>
                                                <Input
                                                    size="small"
                                                    className="nav-input"
                                                    style={{ width: "45px", textAlign: "center" }}
                                                    placeholder="0"
                                                    value={focusedInput?.index === index && focusedInput?.field === "afternoon" && parseFrequency(med.frequency).afternoon === "0" ? "" : parseFrequency(med.frequency).afternoon}
                                                    onFocus={(e) => {
                                                        setFocusedInput({ index, field: "afternoon" });
                                                        if (parseFrequency(med.frequency).afternoon !== "0") e.target.select();
                                                    }}
                                                    onBlur={() => setFocusedInput(null)}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        const p = parseFrequency(med.frequency);
                                                        const newFreq = serializeFrequency(p.morning, val, p.evening, p.night, p.food);
                                                        updateMedicineRow(index, "frequency", newFreq);
                                                    }}
                                                />
                                            </div>
                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                                <span style={{ fontSize: "10px", color: "#8c8c8c" }}>E</span>
                                                <Input
                                                    size="small"
                                                    className="nav-input"
                                                    style={{ width: "45px", textAlign: "center" }}
                                                    placeholder="0"
                                                    value={focusedInput?.index === index && focusedInput?.field === "evening" && parseFrequency(med.frequency).evening === "0" ? "" : parseFrequency(med.frequency).evening}
                                                    onFocus={(e) => {
                                                        setFocusedInput({ index, field: "evening" });
                                                        if (parseFrequency(med.frequency).evening !== "0") e.target.select();
                                                    }}
                                                    onBlur={() => setFocusedInput(null)}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        const p = parseFrequency(med.frequency);
                                                        const newFreq = serializeFrequency(p.morning, p.afternoon, val, p.night, p.food);
                                                        updateMedicineRow(index, "frequency", newFreq);
                                                    }}
                                                />
                                            </div>
                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                                <span style={{ fontSize: "10px", color: "#8c8c8c" }}>N</span>
                                                <Input
                                                    size="small"
                                                    className="nav-input"
                                                    style={{ width: "45px", textAlign: "center" }}
                                                    placeholder="0"
                                                    value={focusedInput?.index === index && focusedInput?.field === "night" && parseFrequency(med.frequency).night === "0" ? "" : parseFrequency(med.frequency).night}
                                                    onFocus={(e) => {
                                                        setFocusedInput({ index, field: "night" });
                                                        if (parseFrequency(med.frequency).night !== "0") e.target.select();
                                                    }}
                                                    onBlur={() => setFocusedInput(null)}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        const p = parseFrequency(med.frequency);
                                                        const newFreq = serializeFrequency(p.morning, p.afternoon, p.evening, val, p.food);
                                                        updateMedicineRow(index, "frequency", newFreq);
                                                    }}
                                                />
                                            </div>
                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                                <span style={{ fontSize: "10px", color: "#8c8c8c" }}>Food</span>
                                                <Select
                                                    size="small"
                                                    className="nav-input"
                                                    style={{ width: "105px" }}
                                                    value={parseFrequency(med.frequency).food || "After Food"}
                                                    onChange={(val) => {
                                                        const p = parseFrequency(med.frequency);
                                                        const newFreq = serializeFrequency(p.morning, p.afternoon, p.evening, p.night, val === "N/A" ? "" : val);
                                                        updateMedicineRow(index, "frequency", newFreq);
                                                    }}
                                                >
                                                    <Option value="N/A">N/A</Option>
                                                    <Option value="Before Food">Before</Option>
                                                    <Option value="After Food">After</Option>
                                                </Select>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                                            <Input
                                                placeholder="5"
                                                className="nav-input"
                                                style={{ width: "60px", textAlign: "center" }}
                                                value={parseDuration(med.duration).value}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    const p = parseDuration(med.duration);
                                                    const newDuration = serializeDuration(val, p.unit);
                                                    updateMedicineRow(index, "duration", newDuration);
                                                }}
                                            />
                                            <Select
                                                className="nav-input"
                                                style={{ width: "100px" }}
                                                value={parseDuration(med.duration).unit || "Days"}
                                                onChange={(val) => {
                                                    const p = parseDuration(med.duration);
                                                    const newDuration = serializeDuration(p.value, val);
                                                    updateMedicineRow(index, "duration", newDuration);
                                                }}
                                            >
                                                <Option value="Days">Days</Option>
                                                <Option value="Hours">Hours</Option>
                                                <Option value="Weeks">Weeks</Option>
                                                <Option value="Months">Months</Option>
                                            </Select>
                                        </div>
                                    </td>
                                    <td>
                                        {medicines.length > 1 && (
                                            <Button
                                                danger
                                                size="small"
                                                icon={<DeleteOutlined />}
                                                onClick={() => removeMedicineRow(index)}
                                            />
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Card>

                {/* Lab Tests Section */}
                <Card title={<h5 style={{ color: "#b01c01ff" }}>Lab Tests</h5>} style={{ marginBottom: "10px" }}>
                    <Select
                        mode="multiple"
                        className="nav-input"
                        style={{ width: "100%" }}
                        placeholder="Select lab tests"
                        value={labTestValues}
                        onChange={(values, options) => {
                            const formattedTests = Array.isArray(options) ? options.map(opt => ({
                                test_code: opt.value, // Now value is the ID
                                test_name: opt.children // children is the Label/Name
                            })) : [];
                            setSelectedLabTests(formattedTests);
                        }}
                    >
                        {labTests.map((test) => (
                            <Option key={test.id} value={test.id}>
                                {test.name}
                            </Option>
                        ))}
                    </Select>
                </Card>

                {/* Advice Section */}
                <Card title={<h5 style={{ color: "#b01c01ff" }}>Advice</h5>} style={{ marginBottom: "10px" }}>
                    <Row gutter={[16, 16]}>
                        <Col span={8}>
                            <Form.Item
                                label={
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                        <span>Diet Advice</span>
                                        <Button
                                            type="text"
                                            size="small"
                                            icon={<AudioOutlined style={{ color: listeningField === "diet_advice" ? "#ff4d4f" : "#1890ff" }} />}
                                            onClick={() => handleListen("diet_advice")}
                                            className={listeningField === "diet_advice" ? "listening-pulse" : ""}
                                            title="Voice Dictation"
                                            style={{ display: "flex", alignItems: "center" }}
                                        >
                                            {listeningField === "diet_advice" ? <span style={{ color: "#ff4d4f", fontSize: "11px", marginLeft: "4px" }}>Listening...</span> : <span style={{ fontSize: "11px", marginLeft: "4px" }}>Dictate</span>}
                                        </Button>
                                    </div>
                                }
                                name="diet_advice"
                            >
                                <TextArea rows={3} placeholder="Diet recommendations" className="nav-input" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item
                                label={
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                        <span>Rest Advice</span>
                                        <Button
                                            type="text"
                                            size="small"
                                            icon={<AudioOutlined style={{ color: listeningField === "rest_advice" ? "#ff4d4f" : "#1890ff" }} />}
                                            onClick={() => handleListen("rest_advice")}
                                            className={listeningField === "rest_advice" ? "listening-pulse" : ""}
                                            title="Voice Dictation"
                                            style={{ display: "flex", alignItems: "center" }}
                                        >
                                            {listeningField === "rest_advice" ? <span style={{ color: "#ff4d4f", fontSize: "11px", marginLeft: "4px" }}>Listening...</span> : <span style={{ fontSize: "11px", marginLeft: "4px" }}>Dictate</span>}
                                        </Button>
                                    </div>
                                }
                                name="rest_advice"
                            >
                                <TextArea rows={3} placeholder="Rest recommendations" className="nav-input" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item label="Next Visit Date" name="next_visit_date">
                                <DatePicker style={{ width: "100%" }} format="DD-MM-YYYY" className="nav-input" />
                            </Form.Item>
                        </Col>
                    </Row>
                </Card>

                {/* Action Buttons */}
                <Row gutter={[16, 16]} style={{ marginBottom: "20px" }}>
                    <Col span={8}>
                        <Button
                            type="primary"
                            size="large"
                            block
                            htmlType="submit"
                            icon={<SaveOutlined />}
                            loading={loading}
                            title="Shortcut: Alt + S or F10"
                        >
                            Save Prescription (Alt+S)
                        </Button>
                    </Col>
                    <Col span={8}>
                        <Button
                            type="default"
                            size="large"
                            block
                            icon={<PrinterOutlined />}
                            onClick={() => generatePDF(true)}
                            title="Shortcut: Alt + P or F12"
                        >
                            Print Doctor Copy (Alt+P)
                        </Button>
                    </Col>
                    <Col span={8}>
                        <Button
                            type="default"
                            size="large"
                            block
                            icon={<PrinterOutlined />}
                            onClick={() => generatePDF(false)}
                        >
                            Print Patient Copy
                        </Button>
                    </Col>
                </Row>
            </Form>

            {/* Previous History Modal */}
            <Modal
                title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingRight: '30px' }}>
                        <span>Previous Visit History</span>
                        <div>
                            <Button type="primary" size="small" onClick={() => { labBillList(); setLabBillsModal(true); }} style={{ marginRight: '8px' }}>
                                Lab Test Report
                            </Button>
                            <Button type="primary" size="small" onClick={() => { fetchMedicinesBills(); setBillsModal(true); }}>
                                Medicines Bills List
                            </Button>
                        </div>
                    </div>
                }
                open={historyModal}
                onCancel={() => setHistoryModal(false)}
                footer={null}
                width={1000}
            >
                <AntTable
                    dataSource={previousVisits}
                    rowKey="visit_id"
                    pagination={{ pageSize: 10 }}
                >
                    <AntTable.Column
                        title="Visit Date"
                        dataIndex="visit_date"
                        render={(date) => date ? moment(date).format("DD-MM-YYYY hh:mm A") : "-"}
                    />
                    <AntTable.Column
                        title="Diagnosis Summary"
                        render={(_, record) => {
                            const summaryText = record.diagnosis || record.symptoms || "N/A";
                            return (
                                <div style={{
                                    maxWidth: '300px',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }} title={summaryText}>
                                    {summaryText}
                                </div>
                            );
                        }}
                    />
                    <AntTable.Column
                        title="Action"
                        render={(_, record) => (
                            <Button
                                type="primary"
                                size="small"
                                onClick={() => handleViewPrescriptionRecord(record)}
                            >
                                View More
                            </Button>
                        )}
                    />
                </AntTable>
            </Modal>

            {/* View Detailed Prescription Modal */}
            <Modal
                title="Prescription Details"
                open={viewRecordModal}
                onCancel={() => setViewRecordModal(false)}
                footer={[
                    <Button
                        key="print-doctor"
                        type="default"
                        icon={<PrinterOutlined />}
                        onClick={() => generatePrescriptionPDF(selectedRecord, true)}
                        style={{ marginRight: '8px' }}
                    >
                        Print Doctor Copy
                    </Button>,
                    <Button
                        key="print-patient"
                        type="default"
                        icon={<PrinterOutlined />}
                        onClick={() => generatePrescriptionPDF(selectedRecord, false)}
                        style={{ marginRight: '8px' }}
                    >
                        Print Patient Copy
                    </Button>,
                    <Button key="close" type="primary" onClick={() => setViewRecordModal(false)}>
                        Close
                    </Button>
                ]}
                width={800}
            >
                {selectedRecord && (
                    <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '5px' }}>
                        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                            <h2 style={{ color: "#1f1f1fff" }}>Bishop Walsh Memorial Hospital</h2>
                            <p style={{ margin: 0 }}>Thanneerpandal, Thadagam, Coimbatore -641108</p>
                            <p style={{ margin: 0 }}>PH No: 0422-2967607 | walshhospital@gmail.com</p>
                            <hr style={{ margin: '10px 0' }} />
                        </div>
                        <Row style={{ marginBottom: '20px' }}>
                            <Col span={12}>
                                <strong>Patient Name:</strong> {patientInfo?.first_name} {patientInfo?.last_name}<br />
                                <strong>Age/Gender:</strong> {patientInfo?.age} / {patientInfo?.gender}<br />
                                <strong>Patient ID:</strong> {patient_id}
                            </Col>
                            <Col span={12} style={{ textAlign: 'right' }}>
                                <strong>Doctor:</strong> Dr. {selectedRecord.doctor_name || doctorName}<br />
                                <strong>Date:</strong> {moment(selectedRecord.visit_date).format("DD-MM-YYYY hh:mm A")}<br />
                                <strong>Visit ID:</strong> {selectedRecord.visit_id}
                            </Col>
                        </Row>
                        <hr style={{ marginBottom: '20px' }} />

                        <div style={{ marginBottom: '15px' }}>
                            <strong>Clinical Findings:</strong><br />
                            BP: {selectedRecord.bp || "N/A"} | Pulse: {selectedRecord.pulse || "N/A"} | Temp: {selectedRecord.temperature || "N/A"} | Weight: {selectedRecord.weight || "N/A"}
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <strong>Symptoms:</strong><br />
                            <p style={{ whiteSpace: 'pre-line', marginBottom: 0 }}>{selectedRecord.symptoms || "N/A"}</p>
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <strong>Diagnosis:</strong><br />
                            <p style={{ whiteSpace: 'pre-line', marginBottom: 0 }}>{selectedRecord.diagnosis || "N/A"}</p>
                        </div>
                        <hr style={{ margin: '15px 0' }} />

                        <div style={{ marginBottom: '15px' }}>
                            <strong>Rx:</strong><br />
                            {selectedRecord.medicines && selectedRecord.medicines.length > 0 ? (
                                <table style={{ width: '100%', marginTop: '10px', borderCollapse: 'collapse', fontSize: '14px' }} border="1" cellPadding="5">
                                    <thead>
                                        <tr style={{ backgroundColor: '#f5f5f5', textAlign: 'left' }}>
                                            <th style={{ width: '5%' }}>S.No</th>
                                            <th style={{ width: '40%' }}>Medicine Name</th>
                                            <th style={{ width: '15%' }}>Dosage</th>
                                            <th style={{ width: '20%' }}>Frequency</th>
                                            <th style={{ width: '20%' }}>Duration</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedRecord.medicines.map((med, index) => (
                                            <tr key={index}>
                                                <td>{index + 1}</td>
                                                <td>{med.medicine_name}</td>
                                                <td>{med.dosage}</td>
                                                <td>{med.frequency}</td>
                                                <td>{med.duration}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : "N/A"}
                        </div>
                        <hr style={{ margin: '15px 0' }} />

                        {selectedRecord.lab_tests && selectedRecord.lab_tests.length > 0 && (
                            <>
                                <div style={{ marginBottom: '15px' }}>
                                    <strong>Lab Tests:</strong><br />
                                    <ul style={{ paddingLeft: '20px', marginBottom: 0 }}>
                                        {selectedRecord.lab_tests.map((test, i) => (
                                            <li key={i}>{typeof test === 'string' ? test : (test.test_name || test.name || "Unknown")}</li>
                                        ))}
                                    </ul>
                                </div>
                                <hr style={{ margin: '15px 0' }} />
                            </>
                        )}

                        <div style={{ marginBottom: '30px' }}>
                            <strong>Advice:</strong><br />
                            {selectedRecord.diet_advice && <div style={{ marginTop: '5px' }}>Diet: {selectedRecord.diet_advice}</div>}
                            {selectedRecord.rest_advice && <div style={{ marginTop: '5px' }}>Rest: {selectedRecord.rest_advice}</div>}
                            {selectedRecord.next_visit_date && <div style={{ marginTop: '5px' }}>Next Visit: {moment(selectedRecord.next_visit_date).format("DD-MM-YYYY")}</div>}
                        </div>

                        <div style={{ textAlign: 'right', marginTop: '40px' }}>
                            <strong>Dr. {selectedRecord.doctor_name || doctorName}</strong><br />
                            Doctor Signature
                        </div>
                    </div>
                )}
            </Modal>

            {/* Lab Bills List Modal */}
            <Modal
                title="Lab Test Report"
                open={labBillsModal}
                onCancel={() => setLabBillsModal(false)}
                footer={null}
                width={1000}
            >
                <AntTable
                    dataSource={labBills}
                    rowKey="lab_report_id"
                    pagination={false}
                >
                    <AntTable.Column title="Sno" render={(_, __, index) => index + 1} />
                    <AntTable.Column title="Patient Id" dataIndex="patient_id" />
                    <AntTable.Column title="Patient Name" dataIndex="name" />
                    <AntTable.Column title="Patient Mobile" dataIndex="phone" />
                    <AntTable.Column title="Patient Visit Id" dataIndex="visit_id" />
                    <AntTable.Column title="Lab Report Id" dataIndex="lab_report_id" />
                    <AntTable.Column
                        title="Action"
                        render={(_, record) => (
                            <div>
                                <Button
                                    type="primary"
                                    size="small"
                                    style={{ backgroundColor: '#20c997', borderColor: '#20c997', marginRight: '8px' }}
                                    onClick={() => {
                                        // Handle view lab report
                                        //message.info(`Viewing lab report for ${record.lab_report_id}`);
                                        window.open(`${PUBLIC_URL}/total_lab_print/${record.lab_report_id}`, '_blank');
                                    }}
                                >
                                    view lab report
                                </Button>
                                <Button
                                    type="primary"
                                    size="small"
                                    style={{ backgroundColor: '#20c997', borderColor: '#20c997' }}
                                    onClick={() => {
                                        // Handle view demo report
                                        // message.info(`Viewing demo report for ${record.lab_report_id}`);
                                        window.open(`${PUBLIC_URL}/demo_print/${record.lab_report_id}`, '_blank');
                                    }}
                                >
                                    view demo report
                                </Button>
                            </div>
                        )}
                    />
                </AntTable>
            </Modal>

            <Modal
                title="Medicines Bills List"
                open={billsModal}
                onCancel={() => setBillsModal(false)}
                footer={null}
                width={800}
            >
                <AntTable
                    dataSource={medicinesBills}
                    rowKey="id"
                    pagination={false}
                >
                    <AntTable.Column title="Invoice No" dataIndex="invoice_no" />
                    <AntTable.Column
                        title="Invoice Date"
                        dataIndex="invoice_date"
                        render={(date) => date ? moment(date).format("DD-MM-YYYY") : "-"}
                    />
                    <AntTable.Column title="Total Cost" dataIndex="total_cost" />
                    <AntTable.Column
                        title="Action"
                        render={(_, record) => (
                            <Button
                                type="primary"
                                size="small"
                                onClick={() => {
                                    // setBillData(record);
                                    handleViewBill(record.id);
                                    setShowModal(true);
                                }}
                            >
                                View
                            </Button>
                        )}
                    />
                </AntTable>
            </Modal>

            {showModal && (
                <PharmacyBillModal
                    show={showModal}
                    onHide={() => setShowModal(false)}
                    data={billData}
                    handleInvoiceMedicines={handleInvoiceMedicines}
                />
            )}

            {/* Xray Visits Modal */}
            <Modal
                title="Xray Visits"
                open={xrayModal}
                onCancel={() => setXrayModal(false)}
                footer={null}
                width={1000}
            >
                <AntTable
                    dataSource={xrayList}
                    rowKey={(record) => `${record.bill_id}_${record.act_description}`}
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                >
                    <AntTable.Column title="Sno" render={(_, __, index) => index + 1} />
                    <AntTable.Column title="Visit Id" dataIndex="visit_id" />
                    <AntTable.Column title="Bill Id" dataIndex="bill_id" />
                    <AntTable.Column
                        title="Open Date"
                        dataIndex="order_date"
                        render={(date) => date ? moment(date).format("DD-MM-YYYY") : "-"}
                    />
                    <AntTable.Column title="Description" dataIndex="act_description" />
                    <AntTable.Column title="Status" dataIndex="status" />
                    <AntTable.Column
                        title="Action"
                        render={(_, record) => (
                            <Button
                                type="primary"
                                size="small"
                                onClick={() => fetchXrayNotes(record.bill_id, record.act_description)}
                            >
                                View Note
                            </Button>
                        )}
                    />
                </AntTable>
            </Modal>

            {/* Xray Notes Modal ("All Notes") */}
            <Modal
                title="All Notes"
                open={xrayNotesModal}
                onCancel={() => setXrayNotesModal(false)}
                footer={null}
                width={1000}
            >
                <AntTable
                    dataSource={xrayNotes}
                    rowKey="id"
                    loading={xrayLoading}
                    pagination={false}
                >
                    <AntTable.Column title="SL" render={(_, __, index) => index + 1} />
                    <AntTable.Column
                        title="Date"
                        dataIndex="created_at"
                        render={(date) => date ? moment(date).format("YYYY-MM-DD HH:mm:ss") : "-"}
                    />
                    <AntTable.Column title="Bill ID" dataIndex="bill_id" />
                    <AntTable.Column title="Notes" dataIndex="notes" />
                    <AntTable.Column
                        title="Images / Files"
                        render={(_, record) => {
                            if (!record.file_path) return "-";
                            const base = BASE_URL.replace(/\/api$/, "");
                            const imageUrl = `${base}/xray/${record.file_path}`;
                            const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(record.file_path);
                            return (
                                <div style={{ cursor: 'pointer' }} onClick={() => window.open(imageUrl, '_blank')}>
                                    {isImage ? (
                                        <img 
                                            src={imageUrl} 
                                            alt="Xray Thumbnail" 
                                            style={{ width: '80px', height: 'auto', border: '1px solid #ccc', borderRadius: '4px' }} 
                                        />
                                    ) : (
                                        <span style={{ color: '#1890ff', textDecoration: 'underline' }}>View File</span>
                                    )}
                                </div>
                            );
                        }}
                    />
                </AntTable>
            </Modal>
        </div>
    );
};

export default DoctorPrescriptionEntry;
