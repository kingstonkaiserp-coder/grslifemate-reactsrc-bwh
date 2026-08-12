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
    Tabs,
    AutoComplete,
    Alert,
    notification,
    Popover,
    Checkbox,
} from "antd";
import axios from "axios";
import moment from "moment";
import dayjs from "dayjs";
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
    UploadOutlined,
    FolderOpenOutlined,
} from "@ant-design/icons";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import PharmacyBillModal from "../Pharmacy/bills_view";
import { useInternalMessage } from "antd/es/message/useMessage";

const { TextArea } = Input;
const { Option } = Select;

const ScanDetailsTable = ({ reportId }) => {
    const [details, setDetails] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${NODE_BASE_URL}/doctor/scan_report_details/${reportId}`);
                setDetails(res.data.details || []);
            } catch (err) {
                console.error("Failed to load scan report details:", err);
            } finally {
                setLoading(false);
            }
        };
        if (reportId) {
            fetchDetails();
        }
    }, [reportId]);

    return (
        <AntTable
            dataSource={details}
            rowKey="id"
            loading={loading}
            pagination={false}
            size="small"
            bordered
        >
            <AntTable.Column title="Parameter" dataIndex="test_label_name" width="30%" />
            <AntTable.Column title="Value" dataIndex="report_value" width="30%" render={(val) => <strong style={{ color: "#d4380d" }}>{val}</strong>} />
            <AntTable.Column title="Units" dataIndex="units" width="20%" />
            <AntTable.Column title="Reference Range" dataIndex="ref_range" width="20%" />
        </AntTable>
    );
};

const LabDetailsTable = ({ reportId }) => {
    const [details, setDetails] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${NODE_BASE_URL}/doctor/lab_report_details/${reportId}`);
                setDetails(res.data.details || []);
            } catch (err) {
                console.error("Failed to load lab report details:", err);
            } finally {
                setLoading(false);
            }
        };
        if (reportId) {
            fetchDetails();
        }
    }, [reportId]);

    return (
        <AntTable
            dataSource={details}
            rowKey="id"
            loading={loading}
            pagination={false}
            size="small"
            bordered
        >
            <AntTable.Column title="Parameter" dataIndex="test_label_name" width="30%" />
            <AntTable.Column title="Value" dataIndex="report_value" width="30%" render={(val) => <strong style={{ color: "#d4380d" }}>{val}</strong>} />
            <AntTable.Column title="Units" dataIndex="units" width="20%" />
            <AntTable.Column title="Reference Range" dataIndex="ref_range" width="20%" />
        </AntTable>
    );
};

// Frequency and duration helpers
const parseFrequency = (freqStr) => {
    const result = { morning: "", afternoon: "", evening: "", night: "", food: "N/A" };
    if (!freqStr) return result;

    let cleanedStr = freqStr;
    if (freqStr.toLowerCase().includes("before food")) {
        result.food = "Before Food";
        cleanedStr = freqStr.replace(/\(?before food\)?/gi, "").trim();
    } else if (freqStr.toLowerCase().includes("after food")) {
        result.food = "After Food";
        cleanedStr = freqStr.replace(/\(?after food\)?/gi, "").trim();
    } else {
        result.food = "N/A";
    }

    let standardized = cleanedStr.replace(/\s*([-+/])\s*/g, "$1");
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



const guessFormat = (medicineName) => {
    let guessedFormat = "Tablet";
    if (!medicineName) return guessedFormat;
    const lowerName = medicineName.toLowerCase();
    if (lowerName.includes("syr") || lowerName.includes("syrup") || lowerName.includes("liquid") || lowerName.includes("suspension") || lowerName.includes("drops")) {
        guessedFormat = "Syrup";
    } else if (lowerName.includes("inj") || lowerName.includes("injection") || lowerName.includes("vial") || lowerName.includes("amp") || lowerName.includes("iv ") || lowerName.includes("im ") || lowerName.includes("infusion")) {
        guessedFormat = "Injection";
    } else if (lowerName.includes("cap") || lowerName.includes("capsule")) {
        guessedFormat = "Capsule";
    } else if (lowerName.includes("tab") || lowerName.includes("tablet")) {
        guessedFormat = "Tablet";
    } else if (lowerName.includes("oint") || lowerName.includes("ointment") || lowerName.includes("cream") || lowerName.includes("gel") || lowerName.includes("lotion")) {
        guessedFormat = "Ointment";
    } else if (lowerName.includes("ext") || lowerName.includes("external")) {
        guessedFormat = "Ext. Use";
    }
    return guessedFormat;
};

const guessFrequencyType = (frequencyStr, format = "Tablet") => {
    if (!frequencyStr) {
        return "STANDARD";
    }

    const freqLower = frequencyStr.toLowerCase();

    // 1. ONCE
    if (freqLower.includes("stat") || freqLower.includes("once now") || freqLower.includes("single") || freqLower.includes("now") || freqLower.includes("one time")) {
        return "ONCE";
    }

    // 2. INTERVAL
    if (freqLower.includes("hour") || freqLower.includes("hr") || freqLower.includes("minute") || freqLower.includes("min") || freqLower.includes("interval")) {
        return "INTERVAL";
    }
    if (freqLower.includes("every") && !freqLower.includes("week") && !freqLower.includes("month") && !freqLower.includes("monday") && !freqLower.includes("tuesday") && !freqLower.includes("wednesday") && !freqLower.includes("thursday") && !freqLower.includes("friday") && !freqLower.includes("saturday") && !freqLower.includes("sunday")) {
        return "INTERVAL";
    }

    // 3. PRN (As Needed)
    if (freqLower.includes("needed") || freqLower.includes("required") || freqLower.includes("sos") || freqLower.includes("pain") || freqLower.includes("wheezing") || freqLower.includes("directed")) {
        return "PRN";
    }

    // 4. PERIODIC
    if (freqLower.includes("daily") || freqLower.includes("once daily") || freqLower.includes("weekly") || freqLower.includes("monthly") || freqLower.includes("alternate") || freqLower.includes("alt") || freqLower.includes("week") || freqLower.includes("month") || freqLower.includes("every monday") || freqLower.includes("every 2 weeks")) {
        return "PERIODIC";
    }

    // 5. STANDARD
    if (freqLower.includes("morning") || freqLower.includes("noon") || freqLower.includes("afternoon") || freqLower.includes("evening") || freqLower.includes("night") || freqLower.includes("-") || freqLower.includes("+")) {
        return "STANDARD";
    }

    return "STANDARD";
};

const calculateTotalQty = (frequency, duration, frequencyType = "STANDARD", format = "Tablet") => {
    const durObj = parseDuration(duration);
    const durValue = parseFloat(durObj.value) || 0;
    let days = durValue;
    if (durObj.unit === "Weeks") {
        days = durValue * 7;
    } else if (durObj.unit === "Months") {
        days = durValue * 30;
    }

    const type = (frequencyType || "STANDARD").toUpperCase();

    if (type === "ONCE") {
        let qty = 1;
        const match = (frequency || "").match(/(\d+(?:\.\d+)?)/);
        if (match) {
            qty = parseFloat(match[1]) || 1;
        }
        return qty > 0 ? qty : 0;
    }

    if (type === "PRN") {
        let dose = 1;
        const match = (frequency || "").match(/(\d+(?:\.\d+)?)/);
        if (match) {
            dose = parseFloat(match[1]) || 1;
        }
        const qty = Math.ceil(dose * days);
        return qty > 0 ? qty : 0;
    }

    if (type === "INTERVAL") {
        const freqLower = (frequency || "").toLowerCase();
        let hours = 24;
        const match = freqLower.match(/(?:every\s*)?(\d+)\s*(?:hour|hr|minute|min)/);
        if (match) {
            const num = parseFloat(match[1]) || 24;
            if (freqLower.includes("minute") || freqLower.includes("min")) {
                hours = num / 60;
            } else {
                hours = num;
            }
        }
        let dailyDoses = 24 / (hours || 24);
        if (dailyDoses < 1) dailyDoses = 1;
        const qty = Math.ceil(dailyDoses * days);
        return qty > 0 ? qty : 0;
    }

    if (type === "PERIODIC") {
        const freqLower = (frequency || "").toLowerCase();
        if (freqLower.includes("weekly")) {
            return Math.ceil((days / 7) * 1);
        } else if (freqLower.includes("monthly")) {
            return Math.ceil((days / 30) * 1);
        } else if (freqLower.includes("every 2 weeks") || freqLower.includes("every 2-weeks") || freqLower.includes("every two weeks")) {
            return Math.ceil((days / 14) * 1);
        } else if (freqLower.includes("alternate") || freqLower.includes("alt")) {
            return Math.ceil(days / 2);
        } else {
            let dose = 1;
            const match = freqLower.match(/(\d+(?:\.\d+)?)/);
            if (match) dose = parseFloat(match[1]) || 1;
            const qty = Math.ceil(dose * days);
            return qty > 0 ? qty : 0;
        }
    }

    // STANDARD
    const freqObj = parseFrequency(frequency);
    const morning = parseFloat(freqObj.morning) || 0;
    const afternoon = parseFloat(freqObj.afternoon) || 0;
    const evening = parseFloat(freqObj.evening) || 0;
    const night = parseFloat(freqObj.night) || 0;

    let dailyDose = morning + afternoon + evening + night;
    if (dailyDose === 0 && frequency && frequency.trim() !== "") {
        const freqLower = frequency.toLowerCase();
        let partsCount = 0;
        if (freqLower.includes("morning")) partsCount++;
        if (freqLower.includes("noon") || freqLower.includes("afternoon")) partsCount++;
        if (freqLower.includes("evening")) partsCount++;
        if (freqLower.includes("night")) partsCount++;

        if (partsCount > 0) {
            dailyDose = partsCount;
        } else {
            const match = frequency.match(/(\d+(?:\.\d+)?)/);
            if (match) {
                dailyDose = parseFloat(match[1]) || 1;
            } else {
                dailyDose = 1;
            }
        }
    }

    const qty = Math.ceil(dailyDose * days);
    return qty > 0 ? qty : 0;
};

// Colors matching PatientEntry cards
const COLORS = {
    visit: "#00838F",
    vitals: "#0D6E8A",
    allergies: "#C62828",
    history: "#4527A0",
    medications: "#2E7D32",
    social: "#4E342E",
    clinical: "#5C6BC0",
    systemic: "#00897B",
    assessment: "#E65100",
    plan: "#6A1B9A",
};

// Custom SectionCard component to force background headers and show icons
const SectionCard = ({ title, color, icon, children, extra }) => {
    return (
        <div style={{
            background: "#FFFFFF",
            borderRadius: "14px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.07), 0 4px 16px rgba(0,0,0,0.04)",
            marginBottom: "24px",
            overflow: "visible",
            border: "1px solid #e8e8e8"
        }}>
            <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 22px",
                background: color,
                borderLeft: "5px solid rgba(0,0,0,0.15)",
                borderBottom: "1px solid #e8e8e8",
                borderTopLeftRadius: "13px",
                borderTopRightRadius: "13px"
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    {icon && <span style={{ fontSize: "18px" }}>{icon}</span>}
                    <h4 style={{
                        margin: 0,
                        fontSize: "15px",
                        fontWeight: "700",
                        letterSpacing: "0.04em",
                        color: "#FFFFFF",
                        fontFamily: "'DM Sans', sans-serif",
                        textTransform: "uppercase"
                    }}>{title}</h4>
                </div>
                {extra && <div style={{ color: "#FFFFFF" }}>{extra}</div>}
            </div>
            <div style={{ padding: "22px" }}>
                {children}
            </div>
        </div>
    );
};

// Get BMI Badge component matching PatientEntry
const getBMIBadge = (bmi) => {
    if (!bmi || isNaN(bmi)) return null;
    const v = parseFloat(bmi);
    let label = "";
    let color = "";
    let bg = "";
    if (v < 18.5) {
        label = "Underweight";
        color = "#1565C0";
        bg = "#E3F2FD";
    } else if (v < 25) {
        label = "Normal";
        color = "#2E7D32";
        bg = "#E8F5E9";
    } else if (v < 30) {
        label = "Overweight";
        color = "#E65100";
        bg = "#FFF3E0";
    } else {
        label = "Obese";
        color = "#B71C1C";
        bg = "#FFEBEE";
    }
    return (
        <span style={{
            display: "inline-block",
            marginLeft: "10px",
            padding: "2px 10px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "700",
            color: color,
            background: bg,
            fontFamily: "Inter, sans-serif"
        }}>
            {label}
        </span>
    );
};

const DoctorPrescriptionEntry = () => {
    const navigate = useNavigate();
    const { patient_id, visit_id } = useParams();
    const [form] = Form.useForm();

    const [loading, setLoading] = useState(false);
    const [patientInfo, setPatientInfo] = useState(null);
    const [activeTabKey, setActiveTabKey] = useState("1");

    // Dynamic Medicines and Lab Tests States
    const [medicines, setMedicines] = useState([
        { medicine_code: "", medicine_name: "", dosage: "", frequency: "0-0-0-0 (After Food)", duration: "", format: "Tablet", frequency_type: "STANDARD" },
    ]);
    const [medicineOptions, setMedicineOptions] = useState([]);
    const [labTests, setLabTests] = useState([]);
    const [selectedLabTests, setSelectedLabTests] = useState([
        { test_code: "", test_name: "", remarks: "" }
    ]);
    const [focusedInput, setFocusedInput] = useState(null);
    const [referringDoctors, setReferringDoctors] = useState([]);
    const [department, setDepartment] = useState([]);
    const [patientCategory, setPatientCategory] = useState([]);
    const [doctorHistory, setDoctorHistory] = useState([]);
    const [doctorHistoryModalVisible, setDoctorHistoryModalVisible] = useState(false);
    const [doctorHistoryLoading, setDoctorHistoryLoading] = useState(false);

    // Dynamic Allergies States
    const [allergies, setAllergies] = useState([]);
    const [allergyInput, setAllergyInput] = useState("");

    // Modals lists and states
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
    const [scanReportsModal, setScanReportsModal] = useState(false);
    const [scanReportsList, setScanReportsList] = useState([]);
    const [reportDetailsModalOpen, setReportDetailsModalOpen] = useState(false);
    const [activeReportId, setActiveReportId] = useState(null);
    const [activeReportType, setActiveReportType] = useState('lab');
    const [labRemarks, setLabRemarks] = useState({});
    const [xrayRemarks, setXrayRemarks] = useState({});
    const [scanRemarks, setScanRemarks] = useState({});
    const [uploadedFilesModalOpen, setUploadedFilesModalOpen] = useState(false);
    const [xrayLoading, setXrayLoading] = useState(false);
    const [labUploadRemarks, setLabUploadRemarks] = useState("");
    const [xrayUploadRemarks, setXrayUploadRemarks] = useState("");
    const [scanUploadRemarks, setScanUploadRemarks] = useState("");
    const [labUploadDescription, setLabUploadDescription] = useState("");
    const [xrayUploadDescription, setXrayUploadDescription] = useState("");
    const [scanUploadDescription, setScanUploadDescription] = useState("");
    const [viewRecordModal, setViewRecordModal] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [vitalsList, setVitalsList] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [dismissedNotifications, setDismissedNotifications] = useState([]);
    const [vitalsAlertDismissed, setVitalsAlertDismissed] = useState(false);
    const [dismissedAllergies, setDismissedAllergies] = useState([]);
    const [dismissedHistory, setDismissedHistory] = useState([]);

    // Medical History States & Helpers
    const [medicalHistory, setMedicalHistory] = useState([]);
    const [problemTypes, setProblemTypes] = useState([]);
    const [newProblemType, setNewProblemType] = useState(undefined);
    const [newProblemYear, setNewProblemYear] = useState("");

    const [doctorFeesAdd, setDoctorFeesAdd] = useState();
    const [doctorFeesDisable, setDoctorFeesDisable] = useState();

    useEffect(() => {
        if (doctorFeesAdd !== undefined) {
            form.setFieldsValue({
                doctor_consultation_fees: doctorFeesAdd == 1
            });
        }
    }, [doctorFeesAdd, form]);

    const defaultProblemTypes = [
        { value: 'Diabetic', label: 'Diabetic' },
        { value: 'HTN', label: 'HTN' },
        { value: 'Asthama', label: 'Asthama' },
        { value: 'Hypothyroid', label: 'Hypothyroid' },
        { value: 'CKD', label: 'CKD' },
        { value: 'CVD', label: 'CVD' },
        { value: 'COPD', label: 'COPD' },
        { value: 'Epilepsy', label: 'Epilepsy' },
        { value: 'Other', label: 'Other' }
    ];

    const handleAddMedicalHistory = () => {
        if (!newProblemType) {
            Swal.fire({
                icon: "warning",
                title: "Required",
                text: "Please select a problem type."
            });
            return;
        }

        if (!newProblemYear || !newProblemYear.trim()) {
            Swal.fire({
                icon: "warning",
                title: "Required",
                text: "Please enter diagnosis year or duration."
            });
            return;
        }

        const exists = medicalHistory.some(item => item.problem_type === newProblemType);
        if (exists) {
            Swal.fire({
                icon: "warning",
                title: "Duplicate",
                text: `${newProblemType} is already added. You can update its notes below.`
            });
            return;
        }

        setMedicalHistory([
            ...medicalHistory,
            { problem_type: newProblemType, year: newProblemYear || "-", comments: "" }
        ]);

        setNewProblemType(undefined);
        setNewProblemYear("");
    };

    const handleRemoveMedicalHistory = (index) => {
        const updated = [...medicalHistory];
        updated.splice(index, 1);
        setMedicalHistory(updated);
    };

    const handleUpdateComments = (index, val) => {
        const updated = [...medicalHistory];
        updated[index].comments = val;
        setMedicalHistory(updated);
    };

    const doctorId = localStorage.getItem("emp_id");
    const doctorName = localStorage.getItem("name");

    const handleUpdateDoctor = async () => {
        const selectedDoctorName = form.getFieldValue("referring_doctor");
        if (!selectedDoctorName) {
            message.warning("Please select a doctor to update");
            return;
        }
        const selectedDoc = referringDoctors.find(doc => doc.name === selectedDoctorName);
        if (!selectedDoc) {
            message.warning("Selected doctor is not found in master database");
            return;
        }

        Swal.fire({
            title: 'Are you sure?',
            text: `Do you want to update the doctor for this visit to ${selectedDoctorName}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, update it!',
            cancelButtonText: 'Cancel'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const res = await axios.post(`${NODE_BASE_URL}/doctor/update_visit_doctor`, {
                        visit_id,
                        doctor_id: selectedDoc.id,
                        name: doctorName || "Doctor"
                    });
                    if (res.data.success) {
                        Swal.fire('Updated!', 'Doctor updated successfully.', 'success');
                        fetchPatientInfo();
                    } else {
                        Swal.fire('Failed!', 'Failed to update doctor: ' + res.data.message, 'error');
                    }
                } catch (err) {
                    console.error('Error updating doctor:', err);
                    Swal.fire('Error!', err.response?.data?.message || 'Error updating doctor.', 'error');
                }
            }
        });
    };

    const handleShowDoctorHistory = async () => {
        setDoctorHistoryModalVisible(true);
        setDoctorHistoryLoading(true);
        try {
            const res = await axios.get(`${NODE_BASE_URL}/doctor/visit_doctor_history/${patient_id}`);
            if (res.data.success) {
                setDoctorHistory(res.data.history || []);
            } else {
                message.error("Failed to load doctor change history");
            }
        } catch (err) {
            console.error("Failed to fetch doctor history:", err);
            message.error("Failed to fetch doctor change history");
        } finally {
            setDoctorHistoryLoading(false);
        }
    };

    const [listeningField, setListeningField] = useState(null);
    const [recognition, setRecognition] = useState(null);
    const activeFieldRef = React.useRef(null);
    const activeCallbackRef = React.useRef(null);
    const isProgrammaticDestroy = React.useRef(false);

    // Notes autocomplete states
    const [mentionTrigger, setMentionTrigger] = useState(null); // '#' or '@' or null
    const [mentionSearch, setMentionSearch] = useState("");
    const [mentionIndex, setMentionIndex] = useState(-1);
    const [mentionSuggestions, setMentionSuggestions] = useState([]);
    const [mentionSelectedIndex, setMentionSelectedIndex] = useState(0);
    const [mentionLoading, setMentionLoading] = useState(false);
    const [notesMedicines, setNotesMedicines] = useState([]);
    const [notesDiagnostics, setNotesDiagnostics] = useState([]);
    const [externalReports, setExternalReports] = useState([]);
    const [externalRemarks, setExternalRemarks] = useState({});
    const [editingRemarks, setEditingRemarks] = useState({});
    const [uploadRemarks, setUploadRemarks] = useState("");
    const [uploadCategory, setUploadCategory] = useState("general");
    const [uploadDescription, setUploadDescription] = useState("");

    useEffect(() => {
        const fetchExternalRemarks = async () => {
            const ids = externalReports.map(r => r.id).filter(Boolean);
            if (ids.length === 0) return;
            try {
                const remarksRes = await axios.post(`${NODE_BASE_URL}/doctor/get_reports_remarks`, {
                    report_ids: ids,
                    report_type: 'external'
                });
                const remarksMap = {};
                remarksRes.data.remarks.forEach(r => {
                    if (!remarksMap[r.report_id]) {
                        remarksMap[r.report_id] = [];
                    }
                    remarksMap[r.report_id].push(r);
                });
                setExternalRemarks(remarksMap);
            } catch (err) {
                console.error("Error fetching external remarks:", err);
            }
        };
        fetchExternalRemarks();
    }, [externalReports]);

    // Scroll active item into view during arrow key navigation
    useEffect(() => {
        if (mentionTrigger && mentionSuggestions.length > 0) {
            const activeEl = document.querySelector(".notes-autocomplete-dropdown .autocomplete-item.active");
            if (activeEl) {
                activeEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
            }
        }
    }, [mentionSelectedIndex, mentionTrigger, mentionSuggestions]);

    // Watch Vitals for BMI
    const weightVal = Form.useWatch("weight", form);
    const heightVal = Form.useWatch("height", form);
    const referralSelectVal = Form.useWatch("referral_select", form);

    // Watch Vitals for Highlight
    const bpSystolicVal = Form.useWatch("bp_systolic", form);
    const bpDiastolicVal = Form.useWatch("bp_diastolic", form);
    const pulseVal = Form.useWatch("pulse", form);
    const spo2Val = Form.useWatch("spo2", form);
    const tempVal = Form.useWatch("temperature", form);
    const grbsVal = Form.useWatch("grbs", form);

    const getBPSysStatus = () => {
        const val = parseFloat(bpSystolicVal);
        if (!isNaN(val)) {
            if (val <= 90 || val > 140) return "error";
        }
        return undefined;
    };

    const getBPDiaStatus = () => {
        const val = parseFloat(bpDiastolicVal);
        if (!isNaN(val)) {
            if (val <= 60 || val >= 90) return "error";
        }
        return undefined;
    };

    const getPulseStatus = () => {
        const val = parseFloat(pulseVal);
        if (!isNaN(val)) {
            if (val < 60 || val > 100) return "error";
        }
        return undefined;
    };

    const getSpo2Status = () => {
        const val = parseFloat(spo2Val);
        if (!isNaN(val)) {
            if (val <= 90) return "error";
            if (val <= 96) return "warning";
        }
        return undefined;
    };

    const getTempStatus = () => {
        const val = parseFloat(tempVal);
        if (!isNaN(val)) {
            if (val < 95.0 || val > 99.5) return "error";
        }
        return undefined;
    };

    const getBPSysStyle = () => {
        const status = getBPSysStatus();
        if (status === "error") return { backgroundColor: "#fff1f0" };
        return {};
    };

    const getBPDiaStyle = () => {
        const status = getBPDiaStatus();
        if (status === "error") return { backgroundColor: "#fff1f0" };
        return {};
    };

    const getPulseStyle = () => {
        const status = getPulseStatus();
        if (status === "error") return { backgroundColor: "#fff1f0" };
        return {};
    };

    const getSpo2Style = () => {
        const status = getSpo2Status();
        if (status === "error") return { backgroundColor: "#fff1f0" };
        if (status === "warning") return { backgroundColor: "#fffbe6" };
        return {};
    };

    const getTempStyle = () => {
        const status = getTempStatus();
        if (status === "error") return { backgroundColor: "#fff1f0" };
        return {};
    };

    const getGrbsStatus = () => {
        const val = parseFloat(grbsVal);
        if (!isNaN(val)) {
            if (val < 70 || val > 200) return "error";
            if (val >= 140 && val <= 200) return "warning";
        }
        return undefined;
    };

    const getGrbsStyle = () => {
        const status = getGrbsStatus();
        if (status === "error") return { backgroundColor: "#fff1f0" };
        if (status === "warning") return { backgroundColor: "#fffbe6" };
        return {};
    };

    useEffect(() => {
        const w = parseFloat(weightVal);
        const hCm = parseFloat(heightVal);
        if (w > 0 && hCm > 0) {
            const hM = hCm / 100;
            const calculatedBmi = (w / (hM * hM)).toFixed(1);
            form.setFieldsValue({ bmi: calculatedBmi });
        } else {
            form.setFieldsValue({ bmi: "" });
        }
    }, [weightVal, heightVal, form]);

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

        rec.onstart = () => console.log("Speech recognition started");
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
        return () => rec.abort();
    }, []);

    const handleListen = (fieldName, callback = null) => {
        if (!recognition) {
            message.warning("Speech recognition is not supported in this browser.");
            return;
        }

        if (listeningField === fieldName) {
            recognition.stop();
            setListeningField(null);
            activeFieldRef.current = null;
            activeCallbackRef.current = null;
        } else {
            if (listeningField) {
                recognition.stop();
            }
            activeFieldRef.current = fieldName;
            activeCallbackRef.current = callback;
            setListeningField(fieldName);

            recognition.onresult = (event) => {
                let finalTranscript = "";
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript + " ";
                    }
                }
                const currentField = activeFieldRef.current;
                const currentCallback = activeCallbackRef.current;

                if (currentCallback && finalTranscript) {
                    currentCallback(finalTranscript);
                } else if (currentField && finalTranscript) {
                    const currentText = form.getFieldValue(currentField) || "";
                    form.setFieldsValue({
                        [currentField]: currentText ? `${currentText.trim()} ${finalTranscript.trim()}` : finalTranscript.trim()
                    });
                }
            };

            recognition.start();
        }
    };

    // Notes autocomplete handlers
    const handleNotesChange = async (e) => {
        const val = e.target.value;
        const cursor = e.target.selectionStart;

        let trigger = null;
        let index = -1;

        for (let i = cursor - 1; i >= 0; i--) {
            const char = val[i];
            if (char === " " || char === "\n") {
                break;
            }
            if (char === "#" || char === "@") {
                if (i === 0 || val[i - 1] === " " || val[i - 1] === "\n") {
                    trigger = char;
                    index = i;
                }
                break;
            }
        }

        if (trigger) {
            const query = val.substring(index + 1, cursor);
            if (trigger !== mentionTrigger || query !== mentionSearch) {
                setMentionTrigger(trigger);
                setMentionSearch(query);
                setMentionIndex(index);
                setMentionSelectedIndex(0);

                if (trigger === "#") {
                    if (query.length >= 2) {
                        setMentionLoading(true);
                        try {
                            const res = await axios.get(
                                `${NODE_BASE_URL}/doctor/medicine_search?query=${query}`
                            );
                            setMentionSuggestions(res.data.medicines || []);
                        } catch (error) {
                            console.error("Autocomplete medicine search failed", error);
                        } finally {
                            setMentionLoading(false);
                        }
                    } else {
                        setMentionSuggestions([]);
                    }
                } else if (trigger === "@") {
                    const filtered = labTests.filter(test =>
                        (test.name || "").toLowerCase().includes(query.toLowerCase())
                    );
                    setMentionSuggestions(filtered);
                }
            }
        } else {
            setMentionTrigger(null);
            setMentionSearch("");
            setMentionIndex(-1);
            setMentionSuggestions([]);
        }
    };

    const handleNotesKeyDown = (e) => {
        if (!mentionTrigger || mentionSuggestions.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setMentionSelectedIndex((prev) =>
                prev + 1 >= mentionSuggestions.length ? 0 : prev + 1
            );
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setMentionSelectedIndex((prev) =>
                prev - 1 < 0 ? mentionSuggestions.length - 1 : prev - 1
            );
        } else if (e.key === "Enter") {
            e.preventDefault();
            const selectedItem = mentionSuggestions[mentionSelectedIndex];
            if (selectedItem) {
                selectMentionItem(selectedItem);
            }
        } else if (e.key === "Escape") {
            e.preventDefault();
            setMentionTrigger(null);
            setMentionSuggestions([]);
        }
    };

    const handleNotesKeyUp = (e) => {
        if (["ArrowUp", "ArrowDown", "Enter", "Escape"].includes(e.key)) {
            return;
        }
        handleNotesChange(e);
    };

    const selectMentionItem = (item) => {
        const currentText = form.getFieldValue("casuality_notes") || "";
        const queryLength = 1 + mentionSearch.length;
        const beforeText = currentText.substring(0, mentionIndex);
        const afterText = currentText.substring(mentionIndex + queryLength);

        let insertedName = "";
        if (mentionTrigger === "#") {
            insertedName = "#" + item.name;
            setNotesMedicines(prev => {
                const exists = prev.some(m => m.medicine_code === item.medicine_code || m.name.toLowerCase() === item.name.toLowerCase());
                if (exists) return prev;
                return [...prev, { medicine_code: item.medicine_code || "", name: item.name }];
            });
        } else if (mentionTrigger === "@") {
            insertedName = "@" + item.name;
            setNotesDiagnostics(prev => {
                const exists = prev.some(t => t.id === item.id || t.name.toLowerCase() === item.name.toLowerCase());
                if (exists) return prev;
                return [...prev, { id: item.id || "", name: item.name }];
            });
        }

        // Format mention item as a bullet point
        let finalInsertedName = insertedName;
        const checkText = beforeText.trim();
        const hasBullet = checkText.endsWith("•");
        if (!hasBullet) {
            if (beforeText === "" || beforeText.endsWith("\n") || beforeText.endsWith("\r")) {
                finalInsertedName = "• " + insertedName;
            } else {
                finalInsertedName = "\n• " + insertedName;
            }
        }

        const newText = beforeText + finalInsertedName + " " + afterText;
        form.setFieldsValue({ casuality_notes: newText });

        setMentionTrigger(null);
        setMentionSearch("");
        setMentionIndex(-1);
        setMentionSuggestions([]);

        setTimeout(() => {
            const element = document.getElementById("casuality_notes");
            if (element) {
                const textarea = element.tagName === "TEXTAREA" ? element : element.querySelector("textarea");
                if (textarea) {
                    textarea.focus();
                    if (typeof textarea.setSelectionRange === "function") {
                        const newCursorPos = mentionIndex + finalInsertedName.length + 1;
                        textarea.setSelectionRange(newCursorPos, newCursorPos);
                    }
                }
            }
        }, 10);
    };

    const removeTagFromNotes = (tagName, trigger = "#") => {
        if (!tagName) return;
        const currentNotes = form.getFieldValue("casuality_notes") || "";
        const tag = `${trigger}${tagName}`;

        const lines = currentNotes.split(/\r?\n/);
        const newLines = lines.map(line => {
            if (line.trim().toLowerCase() === tag.toLowerCase()) {
                return "";
            }
            const escapedTag = tag.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
            const regex = new RegExp(`(^|\\s)${escapedTag}(\\s|$)`, "gi");
            return line.replace(regex, "$1$2").replace(/\s{2,}/g, " ").trim();
        });

        const newNotes = newLines
            .filter(line => line.trim().length > 0)
            .join('\n');

        form.setFieldsValue({ casuality_notes: newNotes });
    };

    const handleReportUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validation (Max 20MB)
        if (file.size > 20 * 1024 * 1024) {
            message.error("File size cannot exceed 20MB");
            return;
        }

        const reader = new FileReader();
        reader.onload = async (event) => {
            const base64Data = event.target.result;
            try {
                setLoading(true);
                const response = await axios.post(`${NODE_BASE_URL}/doctor/upload_report`, {
                    fileData: base64Data,
                    fileName: file.name,
                    description: uploadDescription,
                    remarks: uploadRemarks,
                    patient_id: patient_id,
                    visit_id: visit_id,
                    doctor_id: doctorId,
                    doctor_name: doctorName,
                    document_type: uploadCategory
                });

                if (response.data.success) {
                    const newReport = {
                        id: response.data.id,
                        name: uploadDescription || file.name,
                        url: response.data.fileUrl,
                        remarks: uploadRemarks,
                        document_type: uploadCategory,
                        uploadedAt: response.data.uploadedAt || new Date().toLocaleString()
                    };
                    setExternalReports(prev => [...prev, newReport]);
                    setUploadDescription("");
                    setUploadRemarks("");
                    setUploadCategory("general");
                    message.success("Report uploaded successfully!");
                }
            } catch (error) {
                console.error("Report upload failed:", error);
                message.error("Failed to upload report");
            } finally {
                setLoading(false);
                // Clear the input value so user can upload same file again
                e.target.value = null;
            }
        };
        reader.readAsDataURL(file);
    };

    // Fetch patient vitals logs
    const fetchVitalsList = async () => {
        try {
            const res = await axios.get(`${NODE_BASE_URL}/doctor/patient_vitals/${patient_id}`);
            if (res.data.success) {
                const vitals = res.data.vitals || [];
                setVitalsList(vitals);

                // Auto-fill vitals form fields with the last vital entry if form is empty
                if (vitals.length > 0) {
                    const latestVital = vitals[0];
                    const currentFields = form.getFieldsValue();
                    if (!currentFields.bp_systolic && !currentFields.bp_diastolic && !currentFields.pulse && !currentFields.spo2) {
                        form.setFieldsValue({
                            bp_systolic: latestVital.bp_systolic,
                            bp_diastolic: latestVital.bp_diastolic,
                            pulse: latestVital.pulse,
                            spo2: latestVital.spo2,
                            temperature: latestVital.temperature,
                            weight: latestVital.weight,
                            height: latestVital.height,
                            bmi: latestVital.bmi,
                            grbs: latestVital.grbs,
                        });
                    }
                }
            }
        } catch (error) {
            console.error("Failed to load patient vitals logs:", error);
        }
    };

    // Fetch patient persistent notifications
    const fetchPatientNotifications = async () => {
        try {
            const res = await axios.get(`${NODE_BASE_URL}/doctor/patient_notifications/${patient_id}`);
            if (res.data.success) {
                setNotifications(res.data.notifications || []);
            }
        } catch (error) {
            console.error("Failed to load patient notifications:", error);
        }
    };

    // Check vitals for abnormal ranges and return list of warning strings
    const getAbnormalVitalsWarnings = (v) => {
        if (!v) return [];
        const warnings = [];

        // BP Systolic
        if (v.bp_systolic) {
            const sys = parseFloat(v.bp_systolic);
            if (!isNaN(sys)) {
                if (sys > 140) warnings.push(`BP Systolic is High (${sys} mmHg, normal: 90-140)`);
                if (sys <= 90) warnings.push(`BP Systolic is Low (${sys} mmHg, normal: 90-140)`);
            }
        }
        // BP Diastolic
        if (v.bp_diastolic) {
            const dia = parseFloat(v.bp_diastolic);
            if (!isNaN(dia)) {
                if (dia >= 90) warnings.push(`BP Diastolic is High (${dia} mmHg, normal: 60-90)`);
                if (dia <= 60) warnings.push(`BP Diastolic is Low (${dia} mmHg, normal: 60-90)`);
            }
        }
        // Pulse
        if (v.pulse) {
            const pls = parseFloat(v.pulse);
            if (!isNaN(pls)) {
                if (pls > 100) warnings.push(`Pulse is High (${pls} bpm, normal: 60-100)`);
                if (pls < 60) warnings.push(`Pulse is Low (${pls} bpm, normal: 60-100)`);
            }
        }
        // Temperature
        if (v.temperature) {
            const temp = parseFloat(v.temperature);
            if (!isNaN(temp)) {
                if (temp > 99.5) warnings.push(`Temperature is High (${temp} °F, normal: 95.0-99.5)`);
                if (temp < 95.0) warnings.push(`Temperature is Low (${temp} °F, normal: 95.0-99.5)`);
            }
        }
        // SpO2
        if (v.spo2) {
            const o2 = parseFloat(v.spo2);
            if (!isNaN(o2)) {
                if (o2 < 95) warnings.push(`SpO2 is Low (${o2}%, normal: 95-100)`);
            }
        }
        // GRBS
        if (v.grbs) {
            const glucose = parseFloat(v.grbs);
            if (!isNaN(glucose)) {
                if (glucose > 200) warnings.push(`GRBS is High (${glucose} mg/dl, normal: 70-140)`);
                else if (glucose >= 140 && glucose <= 200) warnings.push(`GRBS is Prediabetic (${glucose} mg/dl, normal: 70-140)`);
                else if (glucose < 70) warnings.push(`GRBS is Low (${glucose} mg/dl, normal: 70-140)`);
            }
        }

        return warnings;
    };

    const handleSaveVitalEntry = async () => {
        try {
            // Get current form values for vitals
            const bp_sys = form.getFieldValue("bp_systolic");
            const bp_dia = form.getFieldValue("bp_diastolic");
            const pulse = form.getFieldValue("pulse");
            const spo2 = form.getFieldValue("spo2");
            const temp = form.getFieldValue("temperature");
            const weight = form.getFieldValue("weight");
            const height = form.getFieldValue("height");
            const bmi = form.getFieldValue("bmi");
            const grbs = form.getFieldValue("grbs");

            if (!bp_sys && !bp_dia && !pulse && !spo2 && !temp && !weight && !height && !grbs) {
                message.warning("Please fill in at least one vital parameter before logging.");
                return;
            }

            setLoading(true);
            const payload = {
                patient_id,
                visit_id,
                bp: `${bp_sys || ""}/${bp_dia || ""}`,
                bp_systolic: bp_sys,
                bp_diastolic: bp_dia,
                pulse,
                temperature: temp,
                weight,
                height,
                bmi,
                spo2,
                grbs,
                doctor_id: doctorId,
                doctor_name: doctorName
            };

            const res = await axios.post(`${NODE_BASE_URL}/doctor/save_vital`, payload);
            if (res.data.success) {
                message.success("Vitals log entry saved successfully!");
                // Refresh vitals list
                fetchVitalsList();
            } else {
                message.error("Failed to save vitals log.");
            }
        } catch (error) {
            console.error("Save vitals log error:", error);
            message.error("Failed to save vitals log to database.");
        } finally {
            setLoading(false);
        }
    };

    // Load Patient Profile & Prescription
    const fetchPatientInfo = async () => {
        try {
            setLoading(true);
            setVitalsAlertDismissed(false);
            setDismissedAllergies([]);
            const res = await axios.get(
                `${NODE_BASE_URL}/doctor/patient_info/${patient_id}/${visit_id}`
            );
            setPatientInfo(res.data.patient);

            // Load Master Lists
            if (res.data.masterData) {
                setMedicineOptions(res.data.masterData.allMedicines || []);
                setLabTests(res.data.masterData.allLabTests || []);
                setReferringDoctors(res.data.masterData.referringDoctors || []);
                setProblemTypes(res.data.masterData.problem_type || []);
                setDoctorFeesAdd(res.data.masterData.doctor_fees_add);
                setDoctorFeesDisable(res.data.masterData.doctor_fees_disable);
            }

            const rawPmh = res.data.past_history ? res.data.past_history.pmh : (res.data.prescription ? res.data.prescription.pmh : null);
            let initialPmhGeneral = "";
            if (rawPmh) {
                try {
                    const parsedPmh = JSON.parse(rawPmh);
                    if (parsedPmh && typeof parsedPmh === 'object' && !Array.isArray(parsedPmh)) {
                        initialPmhGeneral = parsedPmh.pmh_general || "";
                        setMedicalHistory(parsedPmh.problem_list || []);
                    } else if (Array.isArray(parsedPmh)) {
                        setMedicalHistory(parsedPmh);
                        initialPmhGeneral = "";
                    } else {
                        initialPmhGeneral = rawPmh;
                        setMedicalHistory([]);
                    }
                } catch (e) {
                    initialPmhGeneral = rawPmh;
                    setMedicalHistory([]);
                }
            } else {
                setMedicalHistory([]);
            }

            setDepartment(res.data.department);
            setPatientCategory(res.data.patient_cat);

            fetchVitalsList();
            fetchPatientNotifications();

            if (res.data.prescription) {
                const prescription = res.data.prescription;
                const pCat = res.data.patient?.patient_category;
                const parsedCategory = pCat ? String(pCat) : undefined;

                const refDocs = res.data.masterData?.referringDoctors || [];
                let refSelect = undefined;
                if (prescription.referral) {
                    if (prescription.referral === "N/A") {
                        refSelect = "N/A";
                    } else {
                        const isKnownDoc = refDocs.some(d => d.name === prescription.referral);
                        refSelect = isKnownDoc ? prescription.referral : "Others";
                    }
                }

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
                        ? dayjs(prescription.next_visit_date)
                        : null,
                    visit_time: prescription.visit_time || (res.data.patient?.visit_date ? moment(res.data.patient.visit_date).format("HH:mm") : moment().format("HH:mm")),
                    visit_type: prescription.visit_type ? String(prescription.visit_type) : parsedCategory,
                    department: prescription.department || res.data.patient?.department,
                    reg_no: prescription.reg_no || res.data.patient?.patient_id,
                    referring_doctor: prescription.referring_doctor || res.data.patient?.cosulting_doctor,
                    bp_systolic: prescription.bp_systolic,
                    bp_diastolic: prescription.bp_diastolic,
                    spo2: prescription.spo2,
                    height: prescription.height,
                    bmi: prescription.bmi,
                    grbs: prescription.grbs,
                    allergy_notes: res.data.past_history ? res.data.past_history.allergy_notes : prescription.allergy_notes,
                    pmh_general: initialPmhGeneral,
                    surgical: res.data.past_history ? res.data.past_history.surgical : prescription.surgical,
                    family: res.data.past_history ? res.data.past_history.family : prescription.family,
                    immunization: res.data.past_history ? res.data.past_history.immunization : prescription.immunization,
                    menstrual: res.data.past_history ? res.data.past_history.menstrual : prescription.menstrual,
                    otc: prescription.otc,
                    smoking: res.data.past_history ? res.data.past_history.smoking : prescription.smoking,
                    smoking_packs: res.data.past_history ? res.data.past_history.smoking_packs : prescription.smoking_packs,
                    alcohol: res.data.past_history ? res.data.past_history.alcohol : prescription.alcohol,
                    tobacco: res.data.past_history ? res.data.past_history.tobacco : prescription.tobacco,
                    occupation: res.data.past_history ? res.data.past_history.occupation : prescription.occupation,
                    general_examination: prescription.general_examination,
                    doctor_consultation_fees: prescription.doctor_consultation_fees || false,
                    consultation_fee_type: prescription.consultation_fee_type || undefined,
                    respiratory: prescription.respiratory,
                    cvs: prescription.cvs,
                    cns: prescription.cns,
                    pa: prescription.pa,
                    systemic_others: prescription.systemic_others,
                    casuality_notes: prescription.casuality_notes,
                    referral_select: refSelect,
                    referral: prescription.referral
                });

                if (prescription.medicines && prescription.medicines.length > 0) {
                    const loadedMedicines = prescription.medicines.map(med => {
                        let guessedFormat = med.format || guessFormat(med.medicine_name);
                        let guessedFrequencyType = med.frequency_type || guessFrequencyType(med.frequency, guessedFormat);

                        return {
                            ...med,
                            format: guessedFormat,
                            frequency_type: guessedFrequencyType
                        };
                    });
                    setMedicines(loadedMedicines);
                }
                if (prescription.lab_tests && prescription.lab_tests.length > 0) {
                    const loadedTests = prescription.lab_tests.map(test => {
                        return {
                            test_code: typeof test === 'string' ? test : (test.test_code || test.id || ""),
                            test_name: typeof test === 'string' ? test : (test.test_name || test.name || ""),
                            remarks: typeof test === 'object' ? (test.remarks || "") : ""
                        };
                    });
                    setSelectedLabTests(loadedTests);
                } else {
                    setSelectedLabTests([
                        { test_code: "", test_name: "", remarks: "" }
                    ]);
                }
                if (res.data.past_history && Array.isArray(res.data.past_history.allergies)) {
                    setAllergies(res.data.past_history.allergies);
                } else if (Array.isArray(prescription.allergies)) {
                    setAllergies(prescription.allergies);
                } else {
                    setAllergies([]);
                }
                if (prescription.new_medicines) {
                    try {
                        setNotesMedicines(typeof prescription.new_medicines === 'string' ? JSON.parse(prescription.new_medicines) : prescription.new_medicines);
                    } catch (e) {
                        setNotesMedicines([]);
                    }
                } else {
                    setNotesMedicines([]);
                }
                if (prescription.lab_investigations) {
                    try {
                        setNotesDiagnostics(typeof prescription.lab_investigations === 'string' ? JSON.parse(prescription.lab_investigations) : prescription.lab_investigations);
                    } catch (e) {
                        setNotesDiagnostics([]);
                    }
                } else {
                    setNotesDiagnostics([]);
                }

                if (prescription.external_reports) {
                    setExternalReports(prescription.external_reports);
                } else {
                    setExternalReports(res.data.external_reports || []);
                }
            } else {
                setNotesMedicines([]);
                setNotesDiagnostics([]);
                setExternalReports(res.data.external_reports || []);
                const pCat = res.data.patient?.patient_category;
                const parsedCategory = pCat ? String(pCat) : undefined;

                const pastHistory = res.data.past_history;
                let initialPmhGeneral = "";
                if (pastHistory && pastHistory.pmh) {
                    try {
                        const parsedPmh = JSON.parse(pastHistory.pmh);
                        if (parsedPmh && typeof parsedPmh === 'object' && !Array.isArray(parsedPmh)) {
                            initialPmhGeneral = parsedPmh.pmh_general || "";
                            setMedicalHistory(parsedPmh.problem_list || []);
                        } else if (Array.isArray(parsedPmh)) {
                            setMedicalHistory(parsedPmh);
                            initialPmhGeneral = "";
                        } else {
                            initialPmhGeneral = pastHistory.pmh;
                            setMedicalHistory([]);
                        }
                    } catch (e) {
                        initialPmhGeneral = pastHistory.pmh;
                        setMedicalHistory([]);
                    }
                } else {
                    setMedicalHistory([]);
                }

                form.setFieldsValue({
                    visit_time: res.data.patient?.visit_date ? moment(res.data.patient.visit_date).format("HH:mm") : moment().format("HH:mm"),
                    visit_type: parsedCategory,
                    department: res.data.patient?.department,
                    reg_no: res.data.patient?.patient_id,
                    referring_doctor: res.data.patient?.cosulting_doctor || "",
                    referral_select: undefined,
                    referral: "",
                    // Set history fields if pastHistory exists
                    allergy_notes: pastHistory ? pastHistory.allergy_notes : "",
                    pmh_general: initialPmhGeneral,
                    surgical: pastHistory ? pastHistory.surgical : "",
                    family: pastHistory ? pastHistory.family : "",
                    immunization: pastHistory ? pastHistory.immunization : "",
                    menstrual: pastHistory ? pastHistory.menstrual : "",
                    smoking: pastHistory ? pastHistory.smoking : undefined,
                    smoking_packs: pastHistory ? pastHistory.smoking_packs : "",
                    alcohol: pastHistory ? pastHistory.alcohol : undefined,
                    tobacco: pastHistory ? pastHistory.tobacco : undefined,
                    occupation: pastHistory ? pastHistory.occupation : "",
                });

                if (pastHistory && Array.isArray(pastHistory.allergies)) {
                    setAllergies(pastHistory.allergies);
                } else {
                    setAllergies([]);
                }
            }
        } catch (error) {
            message.error("Failed to load patient information");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Autocomplete Medicine Search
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

    // Restored Medicine addition functions
    const addMedicineRow = () => {
        setMedicines([
            ...medicines,
            { medicine_code: "", medicine_name: "", dosage: "", frequency: "1-0-0-0 (After Food)", duration: "", format: "Tablet", frequency_type: "STANDARD" },
        ]);
    };

    const removeMedicineRow = (index) => {
        const newMedicines = medicines.filter((_, i) => i !== index);
        setMedicines(newMedicines);
    };

    const updateMedicineRow = (index, field, value) => {
        setMedicines(prevMedicines => {
            const newMedicines = [...prevMedicines];
            const updatedRow = { ...newMedicines[index], [field]: value };
            if (field === "frequency" || field === "duration" || field === "format" || field === "frequency_type") {
                updatedRow.total_qty = calculateTotalQty(updatedRow.frequency, updatedRow.duration, updatedRow.frequency_type, updatedRow.format);
            }
            newMedicines[index] = updatedRow;
            return newMedicines;
        });
    };

    // Diagnostics addition functions
    const addDiagnosticRow = () => {
        setSelectedLabTests([
            ...selectedLabTests,
            { test_code: "", test_name: "", remarks: "" }
        ]);
    };

    const removeDiagnosticRow = (index) => {
        const newTests = selectedLabTests.filter((_, i) => i !== index);
        setSelectedLabTests(newTests);
    };

    const updateDiagnosticRow = (index, field, value) => {
        setSelectedLabTests(prevTests => {
            const newTests = [...prevTests];
            newTests[index] = { ...newTests[index], [field]: value };
            return newTests;
        });
    };

    // Allergies action helpers
    const addAllergy = () => {
        const value = allergyInput.trim();
        if (value && !allergies.includes(value)) {
            setAllergies([...allergies, value]);
        }
        setAllergyInput("");
    };

    const removeAllergy = (tag) => {
        setAllergies(allergies.filter((t) => t !== tag));
    };

    const handleSavePastHistory = async () => {
        try {
            setLoading(true);
            const payload = {
                patient_id,
                allergies,
                allergy_notes: form.getFieldValue("allergy_notes"),
                pmh: JSON.stringify({ pmh_general: form.getFieldValue("pmh_general") || "", problem_list: medicalHistory }),
                surgical: form.getFieldValue("surgical"),
                family: form.getFieldValue("family"),
                immunization: form.getFieldValue("immunization"),
                menstrual: form.getFieldValue("menstrual"),
                smoking: form.getFieldValue("smoking"),
                smoking_packs: form.getFieldValue("smoking_packs"),
                alcohol: form.getFieldValue("alcohol"),
                tobacco: form.getFieldValue("tobacco"),
                occupation: form.getFieldValue("occupation")
            };
            const res = await axios.post(`${NODE_BASE_URL}/doctor/save_past_history`, payload);
            if (res.data.success) {
                message.success("Allergies & Past History saved successfully!");
                // Refresh active notifications alert board
                fetchPatientNotifications();
            } else {
                message.error("Failed to save past history.");
            }
        } catch (err) {
            console.error("Save past history error:", err);
            message.error("Failed to save past history to database.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeletePastHistory = async () => {
        Swal.fire({
            title: "Delete Past History",
            text: "Are you sure you want to delete this patient's allergies and past history record?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, Delete It",
            cancelButtonText: "Cancel"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    setLoading(true);
                    const res = await axios.delete(`${NODE_BASE_URL}/doctor/delete_past_history/${patient_id}`);
                    if (res.data.success) {
                        message.success("Past history record deleted successfully.");
                        // Clear the UI fields
                        form.setFieldsValue({
                            allergy_notes: "",
                            pmh: "",
                            surgical: "",
                            family: "",
                            immunization: "",
                            menstrual: "",
                            smoking: undefined,
                            smoking_packs: "",
                            alcohol: undefined,
                            tobacco: undefined,
                            occupation: ""
                        });
                        setAllergies([]);
                        fetchPatientNotifications();
                    } else {
                        message.error("Failed to delete past history.");
                    }
                } catch (err) {
                    console.error("Delete past history error:", err);
                    message.error("Failed to delete past history from database.");
                } finally {
                    setLoading(false);
                }
            }
        });
    };

    // History and Lists Loading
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
                { patient_id }
            );
            setMedicinesBills(res.data.bills_list || res.data.history || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const labBillList = async () => {
        try {
            setLoading(true);
            const res = await axios.post(
                `${NODE_BASE_URL}/doctor/lab_test_report`,
                { patient_id }
            );
            setLabBills(res.data.lab_test_report || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveRemark = async (report_id, report_type, remarks) => {
        try {
            setLoading(true);
            const res = await axios.post(`${NODE_BASE_URL}/doctor/save_report_remark`, {
                report_id,
                report_type,
                remarks,
                created_by: doctorName || "Doctor"
            });
            if (res.data.success) {
                message.success("Remarks saved successfully");

                // Clear the editing state for this report
                setEditingRemarks(prev => {
                    const copy = { ...prev };
                    delete copy[report_id];
                    return copy;
                });

                const newRemarkObj = {
                    report_id,
                    remarks,
                    created_by: doctorName || "Doctor",
                    created_at: new Date().toISOString()
                };

                // Append to the correct state hook mapping
                if (report_type === 'lab') {
                    setLabRemarks(prev => ({
                        ...prev,
                        [report_id]: [newRemarkObj, ...(prev[report_id] || [])]
                    }));
                } else if (report_type === 'xray') {
                    setXrayRemarks(prev => ({
                        ...prev,
                        [report_id]: [newRemarkObj, ...(prev[report_id] || [])]
                    }));
                } else if (report_type === 'scan') {
                    setScanRemarks(prev => ({
                        ...prev,
                        [report_id]: [newRemarkObj, ...(prev[report_id] || [])]
                    }));
                } else if (report_type === 'external') {
                    setExternalRemarks(prev => ({
                        ...prev,
                        [report_id]: [newRemarkObj, ...(prev[report_id] || [])]
                    }));
                }
            } else {
                message.error("Failed to save remarks");
            }
        } catch (error) {
            console.error("Save remark error:", error);
            message.error("Failed to save remarks to database");
        } finally {
            setLoading(false);
        }
    };

    const handleLastLabReportClick = async () => {
        try {
            setLoading(true);
            const res = await axios.post(
                `${NODE_BASE_URL}/doctor/lab_test_report`,
                { patient_id }
            );
            const list = res.data.lab_test_report || [];
            setLabBills(list);

            // Fetch remarks
            const ids = list.map(item => item.lab_report_id).filter(Boolean);
            if (ids.length > 0) {
                try {
                    const remarksRes = await axios.post(`${NODE_BASE_URL}/doctor/get_reports_remarks`, {
                        report_ids: ids,
                        report_type: 'lab'
                    });
                    const remarksMap = {};
                    remarksRes.data.remarks.forEach(r => {
                        if (!remarksMap[r.report_id]) {
                            remarksMap[r.report_id] = [];
                        }
                        remarksMap[r.report_id].push(r);
                    });
                    setLabRemarks(remarksMap);
                } catch (err) {
                    console.error("Error fetching lab remarks:", err);
                }
            }
            setLabBillsModal(true);
        } catch (error) {
            console.error("Failed to load lab reports:", error);
            setLabBills([]);
            setLabBillsModal(true);
        } finally {
            setLoading(false);
        }
    };

    const handleLastMedicineBillClick = async () => {
        try {
            setLoading(true);
            const res = await axios.post(
                `${NODE_BASE_URL}/pharmacy/getCustomerBillsList/getCustomerBillsList`,
                { patient_id }
            );
            const list = res.data.bills_list || res.data.history || [];
            if (list.length > 0) {
                const sorted = [...list].sort((a, b) => b.id - a.id);
                handleViewBill(sorted[0].id, 1);
            } else {
                message.warning("No medicine bills found for this patient");
            }
        } catch (error) {
            message.error("Failed to load medicine bills");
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
            const list = res.data.xray_list || [];
            setXrayList(list);

            // Fetch remarks
            const ids = list.map(item => item.charge_id).filter(Boolean);
            if (ids.length > 0) {
                try {
                    const remarksRes = await axios.post(`${NODE_BASE_URL}/doctor/get_reports_remarks`, {
                        report_ids: ids,
                        report_type: 'xray'
                    });
                    const remarksMap = {};
                    remarksRes.data.remarks.forEach(r => {
                        if (!remarksMap[r.report_id]) {
                            remarksMap[r.report_id] = [];
                        }
                        remarksMap[r.report_id].push(r);
                    });
                    setXrayRemarks(remarksMap);
                } catch (err) {
                    console.error("Error fetching xray remarks:", err);
                }
            }

            setXrayModal(true);
        } catch (error) {
            console.error("Failed to load patient xray list:", error);
            setXrayList([]);
            setXrayModal(true);
        } finally {
            setLoading(false);
        }
    };

    const fetchScanReportsList = async () => {
        try {
            setLoading(true);
            const res = await axios.get(
                `${NODE_BASE_URL}/doctor/patient_scan_list/${patient_id}`
            );
            const list = res.data.scan_list || [];
            setScanReportsList(list);

            // Fetch remarks
            const ids = list.map(item => item.scan_id).filter(Boolean);
            if (ids.length > 0) {
                try {
                    const remarksRes = await axios.post(`${NODE_BASE_URL}/doctor/get_reports_remarks`, {
                        report_ids: ids,
                        report_type: 'scan'
                    });
                    const remarksMap = {};
                    remarksRes.data.remarks.forEach(r => {
                        if (!remarksMap[r.report_id]) {
                            remarksMap[r.report_id] = [];
                        }
                        remarksMap[r.report_id].push(r);
                    });
                    setScanRemarks(remarksMap);
                } catch (err) {
                    console.error("Error fetching scan remarks:", err);
                }
            }

            setScanReportsModal(true);
        } catch (error) {
            console.error("Failed to load patient scan list:", error);
            setScanReportsList([]);
            setScanReportsModal(true);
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
        } finally {
            setXrayLoading(false);
        }
    };

    const handleOutsideReportUpload = (file, type, descriptionOrRemarks, remarksOrCallback, clearRemarksCallback, clearDescriptionCallback) => {
        if (!file) return;

        if (file.size > 20 * 1024 * 1024) {
            message.error("File size cannot exceed 20MB");
            return;
        }

        let finalDescription = "";
        let finalRemarks = "";
        let onClearRemarks = null;
        let onClearDescription = null;

        if (typeof remarksOrCallback === 'function') {
            // Old signature: handleOutsideReportUpload(file, type, remarks, clearRemarksCallback)
            finalRemarks = descriptionOrRemarks;
            onClearRemarks = remarksOrCallback;
        } else {
            // New signature: handleOutsideReportUpload(file, type, description, remarks, clearRemarksCallback, clearDescriptionCallback)
            finalDescription = descriptionOrRemarks;
            finalRemarks = remarksOrCallback;
            onClearRemarks = clearRemarksCallback;
            onClearDescription = clearDescriptionCallback;
        }

        const reader = new FileReader();
        reader.onload = async (event) => {
            const base64Data = event.target.result;
            try {
                setLoading(true);
                const response = await axios.post(`${NODE_BASE_URL}/doctor/upload_report`, {
                    fileData: base64Data,
                    fileName: file.name,
                    description: finalDescription,
                    remarks: finalRemarks,
                    patient_id: patient_id,
                    visit_id: visit_id,
                    doctor_id: doctorId,
                    doctor_name: doctorName,
                    document_type: type
                });

                if (response.data.success) {
                    const newReport = {
                        id: response.data.id,
                        name: finalDescription || file.name,
                        url: response.data.fileUrl,
                        remarks: finalRemarks,
                        document_type: type,
                        uploadedAt: response.data.uploadedAt || new Date().toLocaleString()
                    };
                    setExternalReports(prev => [...prev, newReport]);
                    if (onClearRemarks) onClearRemarks("");
                    if (onClearDescription) onClearDescription("");
                    message.success("Outside report uploaded successfully!");
                }
            } catch (error) {
                console.error("Outside report upload failed:", error);
                message.error("Failed to upload outside report");
            } finally {
                setLoading(false);
            }
        };
        reader.readAsDataURL(file);
    };

    const handleSaveOutsideReportRemark = async (id, remarks) => {
        try {
            setLoading(true);
            const res = await axios.post(`${NODE_BASE_URL}/doctor/update_report_remark`, {
                id,
                remarks
            });
            if (res.data.success) {
                message.success("Remarks saved successfully");
                setExternalReports(prev => prev.map(r => r.id === id ? { ...r, remarks } : r));
            } else {
                message.error("Failed to save remarks");
            }
        } catch (error) {
            console.error("Save outside report remark error:", error);
            message.error("Failed to save remarks to database");
        } finally {
            setLoading(false);
        }
    };

    const sortReportsByDate = (a, b) => {
        const parseDate = (dateStr) => {
            if (!dateStr) return new Date(0);
            let m = moment(dateStr, [
                "DD-MM-YYYY HH:mm:ss",
                "DD-MM-YYYY hh:mm A",
                "YYYY-MM-DD HH:mm:ss",
                "DD-MM-YYYY",
                "YYYY-MM-DD",
                "YYYY-MM-DDTHH:mm:ss.sssZ"
            ]);
            return m.isValid() ? m.toDate() : new Date(dateStr);
        };
        return parseDate(b.date) - parseDate(a.date);
    };

    const handleViewBill = (invoice_no, type) => {
        setBillData({ invoice_no, type });
        setShowModal(true);
    };

    const handleConsultationFeeChange = (e) => {
        const isChecked = e.target.checked;
        const checkValue = isChecked ? 1 : 0;

        Swal.fire({
            title: "Are you sure?",
            text: `Do you want to ${isChecked ? "select" : "unselect"} Doctor Consultation Fees?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, confirm",
            cancelButtonText: "Cancel"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const response = await axios.post(`${NODE_BASE_URL}/doctor/update_consultation_fees`, {
                        patient_id: patient_id,
                        doctor_id: doctorId,
                        visit_id: visit_id,
                        check: checkValue,
                        username: doctorName,
                    });

                    console.log('data response', response.data);

                    if (response.data && response.data.success) {
                        Swal.fire("Success!", response.data.message || "Doctor consultation fees updated successfully.", "success");
                        setDoctorFeesAdd(isChecked ? 1 : 0);
                        form.setFieldsValue({ doctor_consultation_fees: isChecked });
                    } else {
                        Swal.fire("Error!", response.data?.message || "Failed to update Doctor Consultation Fees.", "error");
                        setDoctorFeesAdd(!isChecked ? 1 : 0);
                        form.setFieldsValue({ doctor_consultation_fees: !isChecked });
                    }
                } catch (error) {
                    console.error("Error updating consultation fees:", error);
                    const errMsg = error.response?.data?.message || "Failed to update Doctor Consultation Fees.";
                    Swal.fire("Error!", errMsg, "error");
                    setDoctorFeesAdd(!isChecked ? 1 : 0);
                    form.setFieldsValue({ doctor_consultation_fees: !isChecked });
                }
            } else {
                setDoctorFeesAdd(!isChecked ? 1 : 0);
                form.setFieldsValue({ doctor_consultation_fees: !isChecked });
            }
        });
    };

    const handleViewPrescriptionRecord = (record) => {
        setSelectedRecord(record);
        setViewRecordModal(true);
    };

    const handleRefreshForm = () => {
        form.resetFields();
        setMedicines([
            { medicine_code: "", medicine_name: "", dosage: "", frequency: "", duration: "", format: "Tablet", frequency_type: "STANDARD" },
        ]);
        setSelectedLabTests([
            { test_code: "", test_name: "", remarks: "" }
        ]);
        setAllergies([]);
        setMedicalHistory([]);
        setDismissedAllergies([]);
        setDismissedHistory([]);
        setDismissedNotifications([]);
        setVitalsAlertDismissed(false);
        setNotesMedicines([]);
        setNotesDiagnostics([]);
        setExternalReports([]);
        setMentionTrigger(null);
        setMentionSearch("");
        setMentionIndex(-1);
        setMentionSuggestions([]);
        if (patientInfo) {
            const pCat = patientInfo.patient_category;
            const parsedCategory = pCat ? String(pCat) : undefined;
            form.setFieldsValue({
                visit_time: patientInfo.visit_date ? moment(patientInfo.visit_date).format("HH:mm") : moment().format("HH:mm"),
                visit_type: parsedCategory,
                department: patientInfo.department,
                reg_no: patientInfo.patient_id,
                referring_doctor: patientInfo.cosulting_doctor || "",
                referral_select: undefined,
                referral: "",
            });
        } else {
            form.setFieldsValue({
                visit_time: moment().format("HH:mm"),
                referral_select: undefined,
                referral: "",
            });
        }
        message.success("Form cleared for new entry");
    };

    useEffect(() => {
        fetchPatientInfo();
    }, [patient_id, visit_id]);

    // Keyboard Shortcuts - Refactored to use e.code for absolute layout keybind safety
    useEffect(() => {
        const handleKeyDown = (e) => {
            // circular input navigation: Ctrl + Arrow keys
            if (e.ctrlKey && (e.code === "ArrowRight" || e.code === "ArrowLeft")) {
                const navElements = document.querySelectorAll(".nav-input");
                const currentElement = document.activeElement;
                const index = Array.from(navElements).findIndex(el =>
                    el === currentElement || el.contains(currentElement)
                );

                if (index !== -1) {
                    e.preventDefault();
                    let nextIndex = e.code === "ArrowRight" ? index + 1 : index - 1;

                    if (nextIndex >= navElements.length) nextIndex = 0;
                    if (nextIndex < 0) nextIndex = navElements.length - 1;

                    const nextEl = navElements[nextIndex];
                    if (nextEl) {
                        const input = nextEl.querySelector("input, textarea") || nextEl;
                        input.focus();
                    }
                }
            }

            // Enter key navigation
            if (e.key === "Enter") {
                const currentElement = document.activeElement;
                if (currentElement && currentElement.tagName === "TEXTAREA") return;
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

            // Alt Shortcuts using e.code and e.key as fallbacks
            if (e.altKey) {
                const key = e.key ? e.key.toLowerCase() : "";
                const code = e.code;

                if (code === "Digit1" || key === "1" || key === "&") {
                    e.preventDefault();
                    setActiveTabKey("1");
                } else if (code === "Digit2" || key === "2" || key === "é") {
                    e.preventDefault();
                    setActiveTabKey("2");
                } else if (code === "Digit3" || key === "3" || key === "\"") {
                    e.preventDefault();
                    setActiveTabKey("3");
                } else if (code === "Digit4" || key === "4" || key === "'") {
                    e.preventDefault();
                    setActiveTabKey("4");
                } else if (code === "KeyS" || key === "s") {
                    e.preventDefault();
                    form.submit();
                } else if (code === "KeyP" || key === "p") {
                    e.preventDefault();
                    generatePDF(true);
                } else if (code === "KeyA" || key === "a") {
                    e.preventDefault();
                    addMedicineRow();
                } else if (code === "KeyD" || key === "d") {
                    e.preventDefault();
                    addDiagnosticRow();
                } else if (code === "KeyH" || key === "h") {
                    e.preventDefault();
                    fetchPreviousHistory();
                    fetchMedicinesBills();
                    labBillList();
                } else if (code === "KeyC" || key === "c") {
                    e.preventDefault();
                    handleRefreshForm();
                }
            }

            if (e.key === "F10") {
                e.preventDefault();
                form.submit();
            }
            if (e.key === "F12") {
                e.preventDefault();
                generatePDF(true);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [form, patientInfo, allergies, medicines, selectedLabTests, activeTabKey]);

    // Save Action
    const handleSavePrescription = async (values) => {
        try {
            setLoading(true);

            // Validate medicines (Rx)
            const validMedicines = medicines
                .filter((m) => m.medicine_name && m.medicine_name.trim() !== "")
                .map((m) => ({
                    ...m,
                    total_qty: m.total_qty !== undefined && m.total_qty !== ""
                        ? parseFloat(m.total_qty) || 0
                        : calculateTotalQty(m.frequency, m.duration, m.frequency_type, m.format)
                }));

            // Validate diagnostics
            const validLabTests = selectedLabTests
                .filter((t) => t.test_name && t.test_name.trim() !== "")
                .map((t) => ({
                    test_code: t.test_code,
                    test_name: t.test_name,
                    remarks: t.remarks || ""
                }));

            const notesText = (values.casuality_notes || "").toLowerCase();
            const filteredMeds = notesMedicines.filter(m => notesText.includes(`#${m.name.toLowerCase()}`));
            const filteredDiag = notesDiagnostics.filter(t => notesText.includes(`@${t.name.toLowerCase()}`));

            const prescriptionData = {
                visit_id,
                patient_id,
                doctor_id: doctorId,
                doctor_name: doctorName,
                symptoms: values.symptoms,
                hopi: values.hopi,
                diagnosis: values.diagnosis,
                bp: `${values.bp_systolic || ""}/${values.bp_diastolic || ""}`,
                pulse: values.pulse,
                temperature: values.temperature,
                weight: values.weight,
                medicines: validMedicines,
                lab_tests: validLabTests,

                visit_time: values.visit_time,
                visit_type: values.visit_type,
                department: values.department,
                reg_no: values.reg_no,
                referring_doctor: values.referring_doctor,
                bp_systolic: values.bp_systolic,
                bp_diastolic: values.bp_diastolic,
                spo2: values.spo2,
                height: values.height,
                bmi: values.bmi,
                grbs: values.grbs,
                allergies: allergies,
                allergy_notes: values.allergy_notes,
                pmh: JSON.stringify({ pmh_general: values.pmh_general || "", problem_list: medicalHistory }),
                surgical: values.surgical,
                family: values.family,
                immunization: values.immunization,
                menstrual: values.menstrual,
                current_medications: [], // Removed
                otc: values.otc,
                smoking: values.smoking,
                smoking_packs: values.smoking_packs,
                alcohol: values.alcohol,
                tobacco: values.tobacco,
                occupation: values.occupation,
                general_examination: values.general_examination,
                respiratory: values.respiratory,
                cvs: values.cvs,
                cns: values.cns,
                pa: values.pa,
                systemic_others: values.systemic_others,
                casuality_notes: values.casuality_notes,
                new_medicines: JSON.stringify(filteredMeds),
                lab_investigations: JSON.stringify(filteredDiag),
                diet_advice: values.diet_advice,
                rest_advice: values.rest_advice,
                next_visit_date: values.next_visit_date
                    ? values.next_visit_date.format("YYYY-MM-DD")
                    : null,
                referral: values.referral,
                external_reports: externalReports,
                doctor_consultation_fees: values.doctor_consultation_fees || false,
                consultation_fee_type: values.consultation_fee_type || ""
            };

            await axios.post(
                `${NODE_BASE_URL}/doctor/save_prescription`,
                prescriptionData
            );

            Swal.fire({
                icon: "success",
                title: "Success",
                text: "Prescription and Patient Entry saved successfully!",
            });
            handleRefreshForm();
            navigate(-1);
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Failed to save entry",
            });
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // PDF Generation
    const generatePDF = async (includeSymptoms = true) => {
        try {
            const values = form.getFieldsValue();
            try {
                await form.validateFields();
            } catch (valError) {
                console.warn("Form validation failed, but proceeding to generate PDF:", valError);
            }

            const validMedicines = medicines
                .filter((m) => m.medicine_name && m.medicine_name.trim() !== "")
                .map((m) => ({
                    ...m,
                    total_qty: m.total_qty !== undefined && m.total_qty !== ""
                        ? parseFloat(m.total_qty) || 0
                        : calculateTotalQty(m.frequency, m.duration, m.frequency_type, m.format)
                }));

            const notesText = (values.casuality_notes || "").toLowerCase();
            const filteredMeds = notesMedicines.filter(m => notesText.includes(`#${m.name.toLowerCase()}`));
            const filteredDiag = notesDiagnostics.filter(t => notesText.includes(`@${t.name.toLowerCase()}`));

            const mappedNotesMeds = filteredMeds.map(m => ({
                medicine_code: m.medicine_code,
                medicine_name: m.name,
                dosage: "-",
                frequency: "-",
                duration: "-",
                total_qty: "-"
            }));

            const allPrintMedicines = [
                ...validMedicines,
                ...mappedNotesMeds
            ];

            const mappedNotesDiag = filteredDiag.map(t => ({
                test_code: t.id,
                test_name: t.name
            }));

            const validLabTests = selectedLabTests
                .filter((t) => t.test_name && t.test_name.trim() !== "")
                .map((t) => ({
                    test_code: t.test_code,
                    test_name: t.test_name,
                    remarks: t.remarks || ""
                }));

            const allPrintDiag = [
                ...validLabTests,
                ...mappedNotesDiag
            ];

            setLoading(true);

            const prescriptionData = {
                visit_id,
                patient_id,
                doctor_id: doctorId,
                doctor_name: doctorName,
                symptoms: values.symptoms,
                hopi: values.hopi,
                diagnosis: values.diagnosis,
                bp: `${values.bp_systolic || ""}/${values.bp_diastolic || ""}`,
                pulse: values.pulse,
                temperature: values.temperature,
                weight: values.weight,
                medicines: validMedicines,
                lab_tests: validLabTests,

                visit_time: values.visit_time,
                visit_type: values.visit_type,
                department: values.department,
                reg_no: values.reg_no,
                referring_doctor: values.referring_doctor,
                bp_systolic: values.bp_systolic,
                bp_diastolic: values.bp_diastolic,
                spo2: values.spo2,
                height: values.height,
                bmi: values.bmi,
                grbs: values.grbs,
                allergies: allergies,
                allergy_notes: values.allergy_notes,
                pmh: JSON.stringify({ pmh_general: values.pmh_general || "", problem_list: medicalHistory }),
                surgical: values.surgical,
                family: values.family,
                immunization: values.immunization,
                menstrual: values.menstrual,
                current_medications: [],
                otc: values.otc,
                smoking: values.smoking,
                smoking_packs: values.smoking_packs,
                alcohol: values.alcohol,
                tobacco: values.tobacco,
                occupation: values.occupation,
                general_examination: values.general_examination,
                respiratory: values.respiratory,
                cvs: values.cvs,
                cns: values.cns,
                pa: values.pa,
                systemic_others: values.systemic_others,
                casuality_notes: values.casuality_notes,
                new_medicines: JSON.stringify(filteredMeds),
                lab_investigations: JSON.stringify(filteredDiag),
                diet_advice: values.diet_advice,
                rest_advice: values.rest_advice,
                next_visit_date: values.next_visit_date
                    ? values.next_visit_date.format("YYYY-MM-DD")
                    : null,
                referral: values.referral,
                external_reports: externalReports
            };

            await axios.post(
                `${NODE_BASE_URL}/doctor/save_prescription`,
                prescriptionData
            );

            const doc = new jsPDF();
            doc.setFontSize(18);
            doc.setFont("helvetica", "bold");
            doc.text("Trinity Scans And Labs", 105, 15, { align: "center" });

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text("Dr. M.N. Menon Layout, Thadagam road, TVS Nagar, Coimbatore – 641025.", 105, 22, { align: "center" });
            doc.text("PH No: 90426 55285 | trinityscanslabs108@gmail.com", 105, 28, { align: "center" });

            doc.setLineWidth(0.5);
            doc.line(10, 32, 200, 32);

            // Patient Info
            doc.setFontSize(11);
            doc.setFont("helvetica", "bold");
            doc.text(`Patient Name: ${patientInfo?.first_name || ""} ${patientInfo?.last_name || ""}`, 10, 40);
            doc.text(`Age/Gender: ${patientInfo?.age || "N/A"} / ${patientInfo?.gender || "N/A"}`, 10, 46);
            doc.text(`Patient ID: ${patient_id}`, 10, 52);
            doc.text(`Doctor: ${doctorName}`, 140, 40);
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

            // Clinical Findings (Vitals)
            const hasVitals = values.bp_systolic || values.bp_diastolic || values.pulse || values.spo2 || values.temperature || values.weight || values.height || values.bmi || values.grbs;
            if (hasVitals) {
                yPos = checkPageBreak(yPos, 20);
                doc.setFont("helvetica", "bold");
                doc.text("Clinical Findings (Vitals):", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                const vitalsParts = [];
                if (values.bp_systolic || values.bp_diastolic) {
                    vitalsParts.push(`BP: ${values.bp_systolic || ""}/${values.bp_diastolic || ""} mmHg`);
                }
                if (values.pulse) vitalsParts.push(`Pulse: ${values.pulse} bpm`);
                if (values.spo2) vitalsParts.push(`SpO2: ${values.spo2}%`);
                if (values.temperature) vitalsParts.push(`Temp: ${values.temperature}`);
                if (values.weight) vitalsParts.push(`Weight: ${values.weight}`);
                if (values.height) vitalsParts.push(`Height: ${values.height}`);
                if (values.bmi) vitalsParts.push(`BMI: ${values.bmi}`);
                if (values.grbs) vitalsParts.push(`GRBS: ${values.grbs} mg/dl`);

                doc.text(vitalsParts.join(" | "), 10, yPos);
                yPos += 10;
            }

            // Allergies & Medical History
            const hasAllergies = Array.isArray(allergies) && allergies.length > 0;
            const hasAllergyNotes = values.allergy_notes && values.allergy_notes.trim() !== "";
            const hasHistory = (medicalHistory && medicalHistory.length > 0) ||
                (values.pmh_general && values.pmh_general.trim() !== "") ||
                (values.surgical && values.surgical.trim() !== "") ||
                (values.family && values.family.trim() !== "") ||
                (values.immunization && values.immunization.trim() !== "") ||
                (values.menstrual && values.menstrual.trim() !== "");

            if (hasAllergies || hasAllergyNotes || hasHistory) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Allergies & Medical History:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                if (hasAllergies) {
                    yPos = checkPageBreak(yPos, 5);
                    doc.setFont("helvetica", "bold");
                    doc.text("Known Allergies: ", 15, yPos);
                    doc.setFont("helvetica", "normal");
                    doc.text(allergies.join(", "), 48, yPos);
                    yPos += 5;
                }
                if (hasAllergyNotes) {
                    const notesLines = doc.splitTextToSize(`Reaction Details: ${values.allergy_notes}`, 175);
                    notesLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                let pmhPrintParts = [];
                if (values.pmh_general && values.pmh_general.trim() !== "") {
                    pmhPrintParts.push(values.pmh_general.trim());
                }
                if (medicalHistory && medicalHistory.length > 0) {
                    const listText = medicalHistory.map(item =>
                        `${item.problem_type}${item.year && item.year !== "-" ? ` (${item.year})` : ""}${item.comments ? `: ${item.comments}` : ""}`
                    ).join("; ");
                    pmhPrintParts.push(listText);
                }
                if (pmhPrintParts.length > 0) {
                    const pmhLines = doc.splitTextToSize(`PMH: ${pmhPrintParts.join("; ")}`, 175);
                    pmhLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.surgical && values.surgical.trim() !== "") {
                    const surgicalLines = doc.splitTextToSize(`Surgical History: ${values.surgical}`, 175);
                    surgicalLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.family && values.family.trim() !== "") {
                    const familyLines = doc.splitTextToSize(`Family History: ${values.family}`, 175);
                    familyLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.immunization && values.immunization.trim() !== "") {
                    const immLines = doc.splitTextToSize(`Immunization: ${values.immunization}`, 175);
                    immLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.menstrual && values.menstrual.trim() !== "") {
                    const menLines = doc.splitTextToSize(`Menstrual / Obstetric: ${values.menstrual}`, 175);
                    menLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                yPos += 2;
            }

            // Social History
            const hasSocial = (values.smoking && values.smoking !== "None") ||
                (values.alcohol && values.alcohol !== "None") ||
                (values.tobacco && values.tobacco !== "None") ||
                (values.occupation && values.occupation.trim() !== "");
            if (hasSocial) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Social History:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                let socialParts = [];
                if (values.smoking && values.smoking !== "None") {
                    let smokingStr = `Smoking: ${values.smoking}`;
                    if ((values.smoking === "Current" || values.smoking === "Former") && values.smoking_packs) {
                        smokingStr += ` (${values.smoking_packs} pack-years)`;
                    }
                    socialParts.push(smokingStr);
                }
                if (values.alcohol && values.alcohol !== "None") {
                    socialParts.push(`Alcohol Use: ${values.alcohol}`);
                }
                if (values.tobacco && values.tobacco !== "None") {
                    socialParts.push(`Tobacco/Substance: ${values.tobacco}`);
                }

                if (socialParts.length > 0) {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(socialParts.join(" | "), 15, yPos);
                    yPos += 5;
                }
                if (values.occupation && values.occupation.trim() !== "") {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(`Occupation: ${values.occupation}`, 15, yPos);
                    yPos += 5;
                }
                yPos += 2;
            }

            // Clinical Examination & History
            const hasExam = (values.symptoms && values.symptoms.trim() !== "") ||
                (values.hopi && values.hopi.trim() !== "") ||
                (values.general_examination && values.general_examination.trim() !== "");
            if (includeSymptoms && hasExam) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Clinical Examination & History:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                if (values.symptoms && values.symptoms.trim() !== "") {
                    const symptomsText = doc.splitTextToSize(`Symptoms: ${values.symptoms}`, 175);
                    symptomsText.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.hopi && values.hopi.trim() !== "") {
                    const hopiText = doc.splitTextToSize(`HOPI: ${values.hopi}`, 175);
                    hopiText.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.general_examination && values.general_examination.trim() !== "") {
                    const genLines = doc.splitTextToSize(`General Examination: ${values.general_examination}`, 175);
                    genLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                yPos += 2;
            }

            // Systemic Examination
            const hasSystemic = (values.respiratory && values.respiratory.trim() !== "") ||
                (values.cvs && values.cvs.trim() !== "") ||
                (values.cns && values.cns.trim() !== "") ||
                (values.pa && values.pa.trim() !== "") ||
                (values.systemic_others && values.systemic_others.trim() !== "");
            if (includeSymptoms && hasSystemic) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Systemic Examination:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                if (values.respiratory && values.respiratory.trim() !== "") {
                    const respLines = doc.splitTextToSize(`Respiratory System: ${values.respiratory}`, 175);
                    respLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.cvs && values.cvs.trim() !== "") {
                    const cvsLines = doc.splitTextToSize(`Cardiovascular System: ${values.cvs}`, 175);
                    cvsLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.cns && values.cns.trim() !== "") {
                    const cnsLines = doc.splitTextToSize(`Nervous System (CNS): ${values.cns}`, 175);
                    cnsLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.pa && values.pa.trim() !== "") {
                    const paLines = doc.splitTextToSize(`Per Abdomen (P/A): ${values.pa}`, 175);
                    paLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.systemic_others && values.systemic_others.trim() !== "") {
                    const otherSysLines = doc.splitTextToSize(`Other Systemic Exam: ${values.systemic_others}`, 175);
                    otherSysLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                yPos += 2;
            }

            // Diagnosis
            if (values.diagnosis && values.diagnosis.trim() !== "") {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Provisional Diagnosis:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                const diagText = doc.splitTextToSize(values.diagnosis, 180);
                diagText.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 10, yPos);
                    yPos += 5;
                });
                yPos += 4;
            }

            // Casualty / Emergency Notes
            if (includeSymptoms && values.casuality_notes && values.casuality_notes.trim() !== "") {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Notes:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                const casLines = doc.splitTextToSize(values.casuality_notes, 175);
                casLines.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 15, yPos);
                    yPos += 5;
                });
                yPos += 4;
            }

            // Rx (Medicines Table)
            if (allPrintMedicines.length > 0) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.setFontSize(12);
                doc.text("Rx:", 10, yPos);
                yPos += 6;

                doc.setFontSize(10);
                autoTable(doc, {
                    startY: yPos,
                    head: [['S.No', 'Medicine Name', 'Dosage', 'Frequency', 'Duration', 'Qty']],
                    body: allPrintMedicines.map((med, index) => [
                        index + 1,
                        med.medicine_name || "-",
                        med.dosage || "-",
                        med.frequency || "-",
                        med.duration || "-",
                        med.total_qty || "-"
                    ]),
                    theme: 'grid',
                    headStyles: { fillColor: [245, 245, 245], textColor: [0, 0, 0], fontStyle: 'bold' },
                    columnStyles: {
                        0: { cellWidth: 12 },
                        1: { cellWidth: 'auto' },
                        2: { cellWidth: 25 },
                        3: { cellWidth: 30 },
                        4: { cellWidth: 25 },
                        5: { cellWidth: 15 }
                    },
                    margin: { left: 10, right: 10 },
                    styles: { fontSize: 9 }
                });

                yPos = doc.lastAutoTable.finalY + 10;
            }

            // OTC / Supplements / Herbal (Printed if present)
            if (values.otc && values.otc.trim() !== "") {
                yPos = checkPageBreak(yPos, 10);
                doc.setFont("helvetica", "bold");
                doc.text("OTC / Supplements / Herbal:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                const otcLines = doc.splitTextToSize(values.otc, 180);
                otcLines.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 15, yPos);
                    yPos += 5;
                });
                yPos += 4;
            }

            // Lab Tests
            if (allPrintDiag.length > 0) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Diagnostics:", 10, yPos);
                yPos += 6;

                autoTable(doc, {
                    startY: yPos,
                    head: [["S.No", "Diagnostic / Lab Test Name", "Remarks"]],
                    body: allPrintDiag.map((test, index) => {
                        const testName = typeof test === 'string' ? test : (test.test_name || test.name || "Unknown");
                        const remarks = typeof test === 'object' ? (test.remarks || "-") : "-";
                        return [
                            index + 1,
                            testName,
                            remarks
                        ];
                    }),
                    theme: 'grid',
                    headStyles: { fillColor: [245, 245, 245], textColor: [0, 0, 0], fontStyle: 'bold' },
                    columnStyles: {
                        0: { cellWidth: 12 },
                        1: { cellWidth: 'auto' },
                        2: { cellWidth: 80 }
                    },
                    margin: { left: 10, right: 10 },
                    styles: { fontSize: 9 }
                });

                yPos = doc.lastAutoTable.finalY + 10;
            }

            // Advice & Plan
            const hasAdvice = (values.diet_advice && values.diet_advice.trim() !== "") ||
                (values.rest_advice && values.rest_advice.trim() !== "") ||
                (values.next_visit_date) ||
                (values.referral && values.referral.trim() !== "");
            if (hasAdvice) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Advice & Plan:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                if (values.diet_advice && values.diet_advice.trim() !== "") {
                    const dietText = doc.splitTextToSize(`Advice: ${values.diet_advice}`, 180);
                    dietText.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.rest_advice && values.rest_advice.trim() !== "") {
                    const restText = doc.splitTextToSize(`Rest: ${values.rest_advice}`, 180);
                    restText.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.referral && values.referral.trim() !== "") {
                    const referralText = doc.splitTextToSize(`Referral: ${values.referral}`, 180);
                    referralText.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.next_visit_date) {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(`Next Visit: ${values.next_visit_date.format("DD-MM-YYYY")}`, 15, yPos);
                    yPos += 5;
                }
            }

            yPos += 15;
            yPos = checkPageBreak(yPos, 15);
            doc.line(10, yPos, 200, yPos);
            yPos += 10;

            // Signature
            doc.setFont("helvetica", "bold");
            doc.text(`${doctorName}`, 140, yPos);
            doc.setFont("helvetica", "normal");
            doc.text("Doctor Signature", 140, yPos + 5);

            doc.save(`Prescription_${patient_id}_${visit_id}_${includeSymptoms ? "Doctor" : "Patient"}.pdf`);

            Swal.fire({
                icon: "success",
                title: "Success",
                text: "PDF generated and downloaded successfully!",
            });
        } catch (error) {
            console.error("PDF Error:", error);
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Failed to generate PDF",
            });
        } finally {
            setLoading(false);
        }
    };

    // History Record PDF generator
    const generatePrescriptionPDF = (record, includeSymptoms = true) => {
        if (!record) return;

        let notesMeds = [];
        try {
            notesMeds = typeof record.new_medicines === 'string'
                ? JSON.parse(record.new_medicines || '[]')
                : (record.new_medicines || []);
        } catch (e) { }

        const mappedNotesMeds = notesMeds.map(m => ({
            medicine_code: m.medicine_code,
            medicine_name: m.name,
            dosage: "-",
            frequency: "-",
            duration: "-",
            total_qty: "-"
        }));

        const allPrintMedicines = [
            ...(record.medicines || []),
            ...mappedNotesMeds
        ];

        let notesDiag = [];
        try {
            notesDiag = typeof record.lab_investigations === 'string'
                ? JSON.parse(record.lab_investigations || '[]')
                : (record.lab_investigations || []);
        } catch (e) { }

        const mappedNotesDiag = notesDiag.map(t => ({
            test_code: t.id,
            test_name: t.name
        }));

        const allPrintDiag = [
            ...(record.lab_tests || []),
            ...mappedNotesDiag
        ];

        try {
            const doc = new jsPDF();
            doc.setFontSize(18);
            doc.setFont("helvetica", "bold");
            doc.text("Trinity Scans And Labs", 105, 15, { align: "center" });

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text("Dr. M.N. Menon Layout, Thadagam road, TVS Nagar, Coimbatore – 641025.", 105, 22, { align: "center" });
            doc.text("PH No: 90426 55285 | trinityscanslabs108@gmail.com", 105, 28, { align: "center" });

            doc.setLineWidth(0.5);
            doc.line(10, 32, 200, 32);

            // Patient Info
            doc.setFontSize(11);
            doc.setFont("helvetica", "bold");
            doc.text(`Patient Name: ${patientInfo?.first_name || ""} ${patientInfo?.last_name || ""}`, 10, 40);
            doc.text(`Age/Gender: ${patientInfo?.age || "N/A"} / ${patientInfo?.gender || "N/A"}`, 10, 46);
            doc.text(`Patient ID: ${patient_id}`, 10, 52);
            doc.text(`Doctor: ${record.doctor_name || doctorName}`, 140, 40);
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

            // Vitals
            yPos = checkPageBreak(yPos, 20);
            doc.setFont("helvetica", "bold");
            doc.text("Clinical Findings (Vitals):", 10, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");
            const rawBp = record.bp_systolic ? `${record.bp_systolic}/${record.bp_diastolic}` : record.bp;
            const rawSpo2 = record.spo2 ? `${record.spo2}%` : "N/A";
            const rawHeight = record.height ? `${record.height} cm` : "N/A";
            const rawBmi = record.bmi || "N/A";
            doc.text(`BP: ${rawBp || "N/A"} | Pulse: ${record.pulse || "N/A"} bpm | SpO2: ${rawSpo2} | Temp: ${record.temperature || "N/A"} | Weight: ${record.weight || "N/A"} kg | Height: ${rawHeight} | BMI: ${rawBmi} | GRBS: ${record.grbs || "N/A"} mg/dl`, 10, yPos);
            yPos += 10;

            // Allergies & Medical History
            let allergiesList = [];
            if (Array.isArray(record.allergies)) {
                allergiesList = record.allergies;
            } else if (typeof record.allergies === "string") {
                try {
                    const parsed = JSON.parse(record.allergies);
                    if (Array.isArray(parsed)) allergiesList = parsed;
                    else allergiesList = [record.allergies];
                } catch (e) {
                    allergiesList = record.allergies ? [record.allergies] : [];
                }
            }
            const hasRecAllergies = allergiesList && allergiesList.length > 0;
            const hasRecAllergyNotes = record.allergy_notes && record.allergy_notes.trim() !== "";
            const hasRecHistory = record.pmh || record.surgical || record.family || record.immunization || record.menstrual;

            if (hasRecAllergies || hasRecAllergyNotes || hasRecHistory) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Allergies & Medical History:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                if (hasRecAllergies) {
                    yPos = checkPageBreak(yPos, 5);
                    doc.setFont("helvetica", "bold");
                    doc.text("Known Allergies: ", 15, yPos);
                    doc.setFont("helvetica", "normal");
                    doc.text(allergiesList.join(", "), 48, yPos);
                    yPos += 5;
                }
                if (hasRecAllergyNotes) {
                    const notesLines = doc.splitTextToSize(`Reaction Details: ${record.allergy_notes}`, 175);
                    notesLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.pmh) {
                    let pmhPrintParts = [];
                    try {
                        const parsedPmh = JSON.parse(record.pmh);
                        if (parsedPmh && typeof parsedPmh === 'object' && !Array.isArray(parsedPmh)) {
                            if (parsedPmh.pmh_general && parsedPmh.pmh_general.trim() !== "") {
                                pmhPrintParts.push(parsedPmh.pmh_general.trim());
                            }
                            if (parsedPmh.problem_list && parsedPmh.problem_list.length > 0) {
                                const listText = parsedPmh.problem_list.map(item =>
                                    `${item.problem_type}${item.year && item.year !== "-" ? ` (${item.year})` : ""}${item.comments ? `: ${item.comments}` : ""}`
                                ).join("; ");
                                pmhPrintParts.push(listText);
                            }
                        } else if (Array.isArray(parsedPmh)) {
                            const listText = parsedPmh.map(item =>
                                `${item.problem_type}${item.year && item.year !== "-" ? ` (${item.year})` : ""}${item.comments ? `: ${item.comments}` : ""}`
                            ).join("; ");
                            pmhPrintParts.push(listText);
                        } else {
                            pmhPrintParts.push(record.pmh);
                        }
                    } catch (e) {
                        pmhPrintParts.push(record.pmh);
                    }
                    if (pmhPrintParts.length > 0) {
                        const pmhLines = doc.splitTextToSize(`PMH: ${pmhPrintParts.join("; ")}`, 175);
                        pmhLines.forEach(line => {
                            yPos = checkPageBreak(yPos, 5);
                            doc.text(line, 15, yPos);
                            yPos += 5;
                        });
                    }
                }
                if (record.surgical) {
                    const surgicalLines = doc.splitTextToSize(`Surgical History: ${record.surgical}`, 175);
                    surgicalLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.family) {
                    const familyLines = doc.splitTextToSize(`Family History: ${record.family}`, 175);
                    familyLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.immunization) {
                    const immLines = doc.splitTextToSize(`Immunization: ${record.immunization}`, 175);
                    immLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.menstrual) {
                    const menLines = doc.splitTextToSize(`Menstrual / Obstetric: ${record.menstrual}`, 175);
                    menLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                yPos += 2;
            }

            // Social History
            const hasRecSocial = record.smoking || record.alcohol || record.tobacco || record.occupation;
            if (hasRecSocial) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Social History:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                let socialParts = [];
                if (record.smoking) {
                    let smokingStr = `Smoking: ${record.smoking}`;
                    if ((record.smoking === "Current" || record.smoking === "Former") && record.smoking_packs) {
                        smokingStr += ` (${record.smoking_packs} pack-years)`;
                    }
                    socialParts.push(smokingStr);
                }
                if (record.alcohol) {
                    socialParts.push(`Alcohol Use: ${record.alcohol}`);
                }
                if (record.tobacco) {
                    socialParts.push(`Tobacco/Substance: ${record.tobacco}`);
                }

                if (socialParts.length > 0) {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(socialParts.join(" | "), 15, yPos);
                    yPos += 5;
                }
                if (record.occupation) {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(`Occupation: ${record.occupation}`, 15, yPos);
                    yPos += 5;
                }
                yPos += 2;
            }

            // Clinical Examination & History
            if (includeSymptoms && (record.symptoms || record.hopi || record.general_examination)) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Clinical Examination & History:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                if (record.symptoms) {
                    const symptomsText = doc.splitTextToSize(`Symptoms: ${record.symptoms}`, 175);
                    symptomsText.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.hopi) {
                    const hopiText = doc.splitTextToSize(`HOPI: ${record.hopi}`, 175);
                    hopiText.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.general_examination) {
                    const genLines = doc.splitTextToSize(`General Examination: ${record.general_examination}`, 175);
                    genLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                yPos += 2;
            }

            // Systemic Examination
            const hasRecSystemic = record.respiratory || record.cvs || record.cns || record.pa || record.systemic_others;
            if (includeSymptoms && hasRecSystemic) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Systemic Examination:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                if (record.respiratory) {
                    const respLines = doc.splitTextToSize(`Respiratory System: ${record.respiratory}`, 175);
                    respLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.cvs) {
                    const cvsLines = doc.splitTextToSize(`Cardiovascular System: ${record.cvs}`, 175);
                    cvsLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.cns) {
                    const cnsLines = doc.splitTextToSize(`Nervous System (CNS): ${record.cns}`, 175);
                    cnsLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.pa) {
                    const paLines = doc.splitTextToSize(`Per Abdomen (P/A): ${record.pa}`, 175);
                    paLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.systemic_others) {
                    const otherSysLines = doc.splitTextToSize(`Other Systemic Exam: ${record.systemic_others}`, 175);
                    otherSysLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                yPos += 2;
            }

            // Diagnosis
            if (record.diagnosis) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Diagnosis:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                const diagnosisText = doc.splitTextToSize(record.diagnosis, 180);
                diagnosisText.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 10, yPos);
                    yPos += 5;
                });
                yPos += 4;
            }

            // Casualty / Emergency Notes
            if (includeSymptoms && record.casuality_notes) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Notes:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                const casLines = doc.splitTextToSize(record.casuality_notes, 175);
                casLines.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 15, yPos);
                    yPos += 5;
                });
                yPos += 4;
            }

            // Rx
            yPos = checkPageBreak(yPos, 15);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(12);
            doc.text("Rx:", 10, yPos);
            yPos += 6;

            doc.setFontSize(10);
            if (allPrintMedicines.length > 0) {
                autoTable(doc, {
                    startY: yPos,
                    head: [['S.No', 'Medicine Name', 'Dosage', 'Frequency', 'Duration', 'Qty']],
                    body: allPrintMedicines.map((med, index) => [
                        index + 1,
                        med.medicine_name || "-",
                        med.dosage || "-",
                        med.frequency || "-",
                        med.duration || "-",
                        med.total_qty || calculateTotalQty(med.frequency, med.duration, med.frequency_type, med.format) || "-"
                    ]),
                    theme: 'grid',
                    headStyles: { fillColor: [245, 245, 245], textColor: [0, 0, 0], fontStyle: 'bold' },
                    columnStyles: {
                        0: { cellWidth: 12 },
                        1: { cellWidth: 'auto' },
                        2: { cellWidth: 25 },
                        3: { cellWidth: 30 },
                        4: { cellWidth: 25 },
                        5: { cellWidth: 15 }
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

            // OTC / Supplements / Herbal in history print
            if (record.otc) {
                yPos = checkPageBreak(yPos, 10);
                doc.setFont("helvetica", "bold");
                doc.text("OTC / Supplements / Herbal:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                const otcLines = doc.splitTextToSize(record.otc, 180);
                otcLines.forEach(line => {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(line, 15, yPos);
                    yPos += 5;
                });
                yPos += 4;
            }

            // Lab Tests
            if (allPrintDiag.length > 0) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Diagnostics:", 10, yPos);
                yPos += 6;

                autoTable(doc, {
                    startY: yPos,
                    head: [["S.No", "Diagnostic / Lab Test Name", "Remarks"]],
                    body: allPrintDiag.map((test, index) => {
                        const testName = typeof test === 'string' ? test : (test.test_name || test.name || "Unknown");
                        const remarks = typeof test === 'object' ? (test.remarks || "-") : "-";
                        return [
                            index + 1,
                            testName,
                            remarks
                        ];
                    }),
                    theme: 'grid',
                    headStyles: { fillColor: [245, 245, 245], textColor: [0, 0, 0], fontStyle: 'bold' },
                    columnStyles: {
                        0: { cellWidth: 12 },
                        1: { cellWidth: 'auto' },
                        2: { cellWidth: 80 }
                    },
                    margin: { left: 10, right: 10 },
                    styles: { fontSize: 9 }
                });

                yPos = doc.lastAutoTable.finalY + 10;
            }

            // Advice
            if (record.diet_advice || record.rest_advice || record.next_visit_date || record.referral) {
                yPos = checkPageBreak(yPos, 10);
                doc.setFont("helvetica", "bold");
                doc.text("Advice & Plan:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                if (record.diet_advice) {
                    const dietText = doc.splitTextToSize(`Advice: ${record.diet_advice}`, 180);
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
                if (record.referral) {
                    const referralText = doc.splitTextToSize(`Referral: ${record.referral}`, 180);
                    referralText.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (record.next_visit_date) {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(`Next Visit: ${moment(record.next_visit_date).format("DD-MM-YYYY")}`, 15, yPos);
                    yPos += 5;
                }
            }

            yPos += 15;
            yPos = checkPageBreak(yPos, 15);
            doc.line(10, yPos, 200, yPos);
            yPos += 10;

            doc.setFont("helvetica", "bold");
            doc.text(`${record.doctor_name || doctorName}`, 140, yPos);
            doc.setFont("helvetica", "normal");
            doc.text("Doctor Signature", 140, yPos + 5);

            doc.save(`Prescription_History_${patient_id}_${record.visit_id}_${includeSymptoms ? "Doctor" : "Patient"}.pdf`);
            message.success("PDF generated successfully!");
        } catch (error) {
            console.error("PDF History Error:", error);
            message.error("Failed to generate PDF");
        }
    };

    // Tabs content definitions
    const tabItems = [
        {
            key: "1",
            label: "1. Visit & Vitals",
            forceRender: true,
            children: (
                <div style={{ padding: "12px 0" }}>
                    <SectionCard title="Visit Information" color={COLORS.visit} icon="📅">
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={5}>
                                <Form.Item label="Visit Time" name="visit_time">
                                    <Input type="time" className="nav-input" id="visit_time" disabled />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={5}>
                                <Form.Item label="Visit Type" name="visit_type">
                                    <Select className="nav-input" placeholder="Select visit type" id="visit_type">
                                        {patientCategory?.map((department) => (
                                            <Option key={department.id} value={String(department.id)}>
                                                {department.category_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Department / Specialty" name="department">
                                    <Select className="nav-input" placeholder="Select specialty" id="department">
                                        {department?.map((department) => (
                                            <Option key={department.dep_id} value={department.dep_id}>
                                                {department.dep_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={24} md={8}>
                                <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', width: '100%' }}>
                                    <Form.Item
                                        label="Referring Doctor"
                                        name="referring_doctor"
                                        style={{ flex: 1, marginBottom: 0 }}
                                    >
                                        <Select
                                            placeholder="Select a referring doctor"
                                            allowClear
                                            className="nav-input"
                                            id="referring_doctor"
                                            showSearch
                                            filterOption={(input, option) =>
                                                (option.children || '').toLowerCase().includes(input.toLowerCase())
                                            }
                                            style={{ width: '100%' }}
                                        >
                                            <Option value="">Self / Walk-in</Option>
                                            {referringDoctors.map((doctor) => (
                                                <Option key={doctor.id} value={doctor.name}>
                                                    {doctor.name}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                    <Button
                                        type="primary"
                                        onClick={handleUpdateDoctor}
                                        style={{ flexShrink: 0 }}
                                    >
                                        Update
                                    </Button>
                                    <Button
                                        icon={<HistoryOutlined />}
                                        onClick={handleShowDoctorHistory}
                                        style={{ flexShrink: 0 }}
                                        title="View history"
                                    />
                                </div>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            {/* <Col span={12}>
                                <Form.Item label="Registration No." name="reg_no">
                                    <Input placeholder="REG-2026-001" className="nav-input" id="reg_no" disabled />
                                </Form.Item>
                            </Col> */}

                        </Row>
                    </SectionCard>

                    <SectionCard
                        title="Vitals"
                        color={COLORS.vitals}
                        icon="🩺"
                        extra={
                            vitalsList.length > 0 && (
                                <Button
                                    type="dashed"
                                    size="small"
                                    style={{ color: "#FFF", borderColor: "#FFF", background: "transparent" }}
                                    onClick={() => {
                                        const latestVital = vitalsList[0];
                                        form.setFieldsValue({
                                            bp_systolic: latestVital.bp_systolic,
                                            bp_diastolic: latestVital.bp_diastolic,
                                            pulse: latestVital.pulse,
                                            spo2: latestVital.spo2,
                                            temperature: latestVital.temperature,
                                            weight: latestVital.weight,
                                            height: latestVital.height,
                                            bmi: latestVital.bmi,
                                            grbs: latestVital.grbs,
                                        });
                                        message.success("Loaded last logged vitals into form.");
                                    }}
                                >
                                    Load Last Vitals
                                </Button>
                            )
                        }
                    >
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={8}>
                                <Form.Item label="Blood Pressure (Systolic / Diastolic)">
                                    <Row gutter={8}>
                                        <Col span={11}>
                                            <Form.Item name="bp_systolic" noStyle rules={[{ message: "Systolic is required" }]}>
                                                <Input placeholder="SYS" suffix="mmHg" className="nav-input" id="bp_systolic" status={getBPSysStatus()} style={getBPSysStyle()} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={2} style={{ textAlign: "center", lineHeight: "32px", fontWeight: "bold" }}>/</Col>
                                        <Col span={11}>
                                            <Form.Item name="bp_diastolic" noStyle rules={[{ message: "Diastolic is required" }]}>
                                                <Input placeholder="DIA" suffix="mmHg" className="nav-input" id="bp_diastolic" status={getBPDiaStatus()} style={getBPDiaStyle()} />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={8}>
                                <Form.Item label="Pulse Rate" name="pulse" rules={[{ message: "Pulse rate is required" }]}>
                                    <Input placeholder="72" suffix="bpm" className="nav-input" id="pulse" status={getPulseStatus()} style={getPulseStyle()} />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={8}>
                                <Form.Item label="SpO₂" name="spo2" rules={[{ message: "SpO2 is required" }]}>
                                    <Input placeholder="98" suffix="%" className="nav-input" id="spo2" status={getSpo2Status()} style={getSpo2Style()} />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={5}>
                                <Form.Item label="Temperature" name="temperature">
                                    <Input placeholder="98.6" suffix="°F" className="nav-input" id="temperature" status={getTempStatus()} style={getTempStyle()} />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={5}>
                                <Form.Item label="Weight" name="weight">
                                    <Input placeholder="65" suffix="kg" className="nav-input" id="weight" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={5}>
                                <Form.Item label="Height" name="height">
                                    <Input placeholder="170" suffix="cm" className="nav-input" id="height" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={5}>
                                <Form.Item label="BMI" name="bmi">
                                    <Input
                                        readOnly
                                        style={{ background: "#f5f5f5", cursor: "not-allowed" }}
                                        placeholder="Auto BMI"
                                        suffix={getBMIBadge(weightVal && heightVal ? form.getFieldValue("bmi") : "")}
                                        id="bmi"
                                    />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={4}>
                                <Form.Item label="GRBS" name="grbs">
                                    <Input placeholder="165" suffix="mg/dl" className="nav-input" id="grbs" status={getGrbsStatus()} style={getGrbsStyle()} />
                                </Form.Item>
                            </Col>
                        </Row>
                        <div style={{ textAlign: "right", marginTop: "10px" }}>
                            <Button type="primary" onClick={handleSaveVitalEntry} loading={loading}>
                                Log Current Vitals Entry
                            </Button>
                        </div>
                    </SectionCard>

                    <SectionCard title="Vital Entries Logs" color="#13c2c2" icon="📋">
                        {vitalsList.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "20px", color: "#8c8c8c", border: "1px dashed #d9d9d9", borderRadius: "8px" }}>
                                No vital entries logged for this patient yet.
                            </div>
                        ) : (
                            <div style={{ overflowX: "auto" }}>
                                <AntTable
                                    dataSource={vitalsList}
                                    rowKey="id"
                                    pagination={{ pageSize: 5 }}
                                    size="small"
                                >
                                    <AntTable.Column
                                        title="Date/Time"
                                        dataIndex="created_at"
                                        render={(text) => moment(text).format("DD-MM-YYYY hh:mm A")}
                                    />
                                    <AntTable.Column
                                        title="BP (mmHg)"
                                        render={(_, r) => {
                                            const abnormal = r.bp_systolic > 140 || r.bp_systolic <= 90 || r.bp_diastolic > 90 || r.bp_diastolic < 60;
                                            return <span style={{ color: abnormal ? "#d4380d" : "inherit", fontWeight: abnormal ? "bold" : "normal" }}>{r.bp_systolic}/{r.bp_diastolic}</span>;
                                        }}
                                    />
                                    <AntTable.Column
                                        title="Pulse (bpm)"
                                        render={(_, r) => {
                                            const abnormal = r.pulse > 100 || r.pulse < 60;
                                            return <span style={{ color: abnormal ? "#d4380d" : "inherit", fontWeight: abnormal ? "bold" : "normal" }}>{r.pulse || "-"}</span>;
                                        }}
                                    />
                                    <AntTable.Column
                                        title="Temp (°F)"
                                        render={(_, r) => {
                                            const abnormal = r.temperature > 99.5 || r.temperature < 95.0;
                                            return <span style={{ color: abnormal ? "#d4380d" : "inherit", fontWeight: abnormal ? "bold" : "normal" }}>{r.temperature || "-"}</span>;
                                        }}
                                    />
                                    <AntTable.Column
                                        title="SpO₂ (%)"
                                        render={(_, r) => {
                                            const abnormal = r.spo2 < 95;
                                            return <span style={{ color: abnormal ? "#d4380d" : "inherit", fontWeight: abnormal ? "bold" : "normal" }}>{r.spo2 || "-"}</span>;
                                        }}
                                    />
                                    <AntTable.Column
                                        title="GRBS (mg/dl)"
                                        render={(_, r) => {
                                            if (!r.grbs) return "-";
                                            const val = parseFloat(r.grbs);
                                            if (isNaN(val)) return r.grbs;

                                            let color = "inherit";
                                            let fontWeight = "normal";
                                            if (val < 70 || val > 200) {
                                                color = "#d4380d"; // red
                                                fontWeight = "bold";
                                            } else if (val >= 140 && val <= 200) {
                                                color = "#fa8c16"; // orange/yellow
                                                fontWeight = "bold";
                                            }
                                            return <span style={{ color, fontWeight }}>{r.grbs}</span>;
                                        }}
                                    />
                                    <AntTable.Column
                                        title="Weight / Height / BMI"
                                        render={(_, r) => `${r.weight || "-"} kg / ${r.height || "-"} cm / ${r.bmi || "-"}`}
                                    />
                                    <AntTable.Column title="Logged By" dataIndex="doctor_name" />
                                    <AntTable.Column
                                        title="Action"
                                        render={(_, r) => (
                                            <Button
                                                type="text"
                                                danger
                                                size="small"
                                                onClick={() => {
                                                    Swal.fire({
                                                        title: "Delete Vital Log",
                                                        text: "Are you sure you want to delete this vital log entry?",
                                                        icon: "warning",
                                                        showCancelButton: true,
                                                        confirmButtonColor: "#d33",
                                                        cancelButtonColor: "#3085d6",
                                                        confirmButtonText: "Yes, Delete",
                                                        cancelButtonText: "No"
                                                    }).then(async (result) => {
                                                        if (result.isConfirmed) {
                                                            try {
                                                                setLoading(true);
                                                                const res = await axios.delete(`${NODE_BASE_URL}/doctor/delete_vital/${r.id}`);
                                                                if (res.data.success) {
                                                                    message.success("Vital log deleted successfully.");
                                                                    fetchVitalsList();
                                                                } else {
                                                                    message.error("Failed to delete vital log.");
                                                                }
                                                            } catch (err) {
                                                                console.error("Delete vital error:", err);
                                                                message.error("Failed to delete vital log from database.");
                                                            } finally {
                                                                setLoading(false);
                                                            }
                                                        }
                                                    });
                                                }}
                                            >
                                                Delete
                                            </Button>
                                        )}
                                    />
                                </AntTable>
                            </div>
                        )}
                    </SectionCard>
                </div>
            )
        },
        {
            key: "2",
            label: "2. Clinical Exam",
            forceRender: true,
            children: (
                <div style={{ padding: "12px 0" }}>
                    <SectionCard title="Clinical History" color={COLORS.clinical} icon="🩺">
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Symptoms / Chief Complaints</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "symptoms" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("symptoms")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "symptoms" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="symptoms"
                                    rules={[{ required: true, message: "Symptoms / Chief Complaints are required" }]}
                                >
                                    <TextArea rows={3} placeholder="Chief complaints presented by patient" className="nav-input" id="symptoms" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>History of Present Illness (HOPI)</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "hopi" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("hopi")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "hopi" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="hopi"
                                >
                                    <TextArea rows={4} placeholder="Onset, progression, relief factors..." className="nav-input" id="hopi" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>General Examination</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "general_examination" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("general_examination")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "general_examination" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="general_examination"
                                >
                                    <TextArea rows={3} placeholder="Appearance, pallor, icterus, cyanosis, edema..." className="nav-input" id="general_examination" />
                                </Form.Item>
                            </Col>
                        </Row>
                    </SectionCard>

                    <SectionCard title="Systemic Examination" color={COLORS.systemic} icon="🫁">
                        <Row gutter={[16, 16]}>
                            <Col xs={24} md={12}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Chest / Respiratory System</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "respiratory" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("respiratory")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "respiratory" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="respiratory"
                                >
                                    <TextArea rows={3} placeholder="Air entry, breath sounds, wheeze..." className="nav-input" id="respiratory" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} md={12}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>CVS / Cardiac System</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "cvs" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("cvs")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "cvs" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="cvs"
                                >
                                    <TextArea rows={3} placeholder="Heart sounds, murmurs, rhythm..." className="nav-input" id="cvs" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} md={12}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>CNS / Neuro Systems</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "cns" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("cns")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "cns" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="cns"
                                >
                                    <TextArea rows={3} placeholder="Reflexes, cranial nerves, conscious level..." className="nav-input" id="cns" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} md={12}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>P/A (Per Abdomen)</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "pa" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("pa")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "pa" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="pa"
                                >
                                    <TextArea rows={3} placeholder="Soft/rigid/tender, organomegaly, guarding..." className="nav-input" id="pa" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Others (Systemic Exam)</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "systemic_others" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("systemic_others")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "systemic_others" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="systemic_others"
                                >
                                    <TextArea rows={2} placeholder="Musculoskeletal, skin, or other observations..." className="nav-input" id="systemic_others" />
                                </Form.Item>
                            </Col>
                        </Row>
                    </SectionCard>
                </div>
            )
        },
        {
            key: "3",
            label: "3. Allergies & Past History",
            forceRender: true,
            children: (
                <div style={{ padding: "12px 0" }}>
                    <SectionCard title="Allergies" color={COLORS.allergies} icon="⚠️">
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <div style={{ marginBottom: "12px" }}>
                                    <label style={{ display: "block", marginBottom: "6px", fontWeight: "600" }}>Known Allergies (Drug / Food / Environmental)</label>
                                    <div style={{ display: "flex", gap: "8px" }}>
                                        <Input
                                            value={allergyInput}
                                            onChange={(e) => setAllergyInput(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    addAllergy();
                                                }
                                            }}
                                            placeholder="Type allergy and press Enter"
                                            className="nav-input"
                                            id="allergy_input_field"
                                        />
                                        <Button type="primary" onClick={addAllergy} style={{ background: "#C62828", borderColor: "#C62828" }}>
                                            + Add Allergy
                                        </Button>
                                    </div>
                                </div>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", minHeight: "30px", marginBottom: "12px" }}>
                                    {allergies.length === 0 && (
                                        <span style={{ fontStyle: "italic", color: "#bfbfbf", fontSize: "13px" }}>No allergies added</span>
                                    )}
                                    {allergies.map((tag) => (
                                        <Tag
                                            key={tag}
                                            color="red"
                                            closable
                                            onClose={(e) => {
                                                e.preventDefault();
                                                removeAllergy(tag);
                                            }}
                                        >
                                            {tag}
                                        </Tag>
                                    ))}
                                </div>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Allergy / Reaction Details</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "allergy_notes" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("allergy_notes")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "allergy_notes" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="allergy_notes"
                                >
                                    <TextArea rows={2} placeholder="Describe reactions: rash, anaphylaxis, etc." className="nav-input" id="allergy_notes" />
                                </Form.Item>
                            </Col>
                        </Row>
                    </SectionCard>

                    <SectionCard title="Medical History" color={COLORS.history} icon="📂">
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Past Medical History (PMH) -- old</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "pmh_general" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("pmh_general")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "pmh_general" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="pmh_general"
                                >
                                    <TextArea rows={3} placeholder="Diabetes, Hypertension, Asthma, Prior hospitalisations..." className="nav-input" id="pmh_general" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <div style={{ marginBottom: "20px", padding: "12px", background: "#f9f9f9", borderRadius: "6px", border: "1px solid #e8e8e8" }}>
                            <Row gutter={[16, 16]} align="bottom">
                                <Col xs={24} sm={10}>
                                    <span style={{ fontWeight: 600, display: "block", marginBottom: "8px", color: "#333" }}>Past Medical History (PMH)</span>
                                    <Select
                                        style={{ width: "100%" }}
                                        placeholder="Past Medical History (PMH)"
                                        value={newProblemType}
                                        onChange={(val) => setNewProblemType(val)}
                                        showSearch
                                        filterOption={(input, option) =>
                                            (option?.children || '').toLowerCase().includes(input.toLowerCase())
                                        }
                                    >
                                        {(problemTypes.length > 0 ? problemTypes : defaultProblemTypes).map((type) => (
                                            <Option key={type.value} value={type.value}>
                                                {type.label}
                                            </Option>
                                        ))}
                                    </Select>
                                </Col>
                                <Col xs={24} sm={8}>
                                    <span style={{ fontWeight: 600, display: "block", marginBottom: "8px", color: "#333" }}>Diagnosis Year / Duration</span>
                                    <Input
                                        placeholder="e.g. 2018 or 3 Years"
                                        value={newProblemYear}
                                        onChange={(e) => setNewProblemYear(e.target.value)}
                                    />
                                </Col>
                                <Col xs={24} sm={6}>
                                    <Button
                                        type="primary"
                                        style={{ width: "100%", background: "#0D6E8A", borderColor: "#0D6E8A" }}
                                        icon={<PlusOutlined />}
                                        onClick={handleAddMedicalHistory}
                                    >
                                        Add Problem
                                    </Button>
                                </Col>
                            </Row>
                        </div>

                        {medicalHistory.length > 0 ? (
                            medicalHistory.map((item, index) => (
                                <div key={index} style={{ marginBottom: "15px", padding: "12px", border: "1px solid #e8e8e8", borderRadius: "6px", background: "#ffffff" }}>
                                    <Row gutter={[16, 16]} align="middle">
                                        <Col xs={18} sm={20}>
                                            <span style={{ fontSize: "14px", fontWeight: "bold", color: "#0D6E8A" }}>
                                                🩺 {item.problem_type}
                                                {item.year && item.year !== "-" && <span style={{ color: "#777", fontWeight: "normal", marginLeft: "8px" }}>({item.year})</span>}
                                            </span>
                                        </Col>
                                        <Col xs={6} sm={4} style={{ textAlign: "right" }}>
                                            <Button
                                                type="text"
                                                danger
                                                icon={<DeleteOutlined />}
                                                onClick={() => handleRemoveMedicalHistory(index)}
                                            />
                                        </Col>
                                        <Col span={24} style={{ marginTop: "4px" }}>
                                            <div style={{ display: "flex", flexDirection: "column" }}>
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                                                    <span style={{ fontSize: "12px", color: "#666" }}>Notes</span>
                                                    <Button
                                                        type="text"
                                                        size="small"
                                                        icon={<AudioOutlined style={{ color: listeningField === `pmh_comment_${index}` ? "#ff4d4f" : "#1890ff" }} />}
                                                        onClick={() => handleListen(`pmh_comment_${index}`, (transcript) => {
                                                            const curVal = item.comments || "";
                                                            handleUpdateComments(index, curVal ? `${curVal.trim()} ${transcript.trim()}` : transcript.trim());
                                                        })}
                                                        title="Voice Dictation"
                                                    >
                                                        {listeningField === `pmh_comment_${index}` ? "Listening..." : "Dictate"}
                                                    </Button>
                                                </div>
                                                <TextArea
                                                    rows={2}
                                                    placeholder={`Enter details or notes for ${item.problem_type}...`}
                                                    value={item.comments || ""}
                                                    onChange={(e) => handleUpdateComments(index, e.target.value)}
                                                    className="nav-input"
                                                />
                                            </div>
                                        </Col>
                                    </Row>
                                </div>
                            ))
                        ) : (
                            <div style={{ textAlign: "center", padding: "20px", color: "#999", fontStyle: "italic" }}>
                                No medical history items added. Select a problem type above to add.
                            </div>
                        )}
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Surgical History</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "surgical" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("surgical")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "surgical" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="surgical"
                                >
                                    <TextArea rows={3} placeholder="Previous surgeries, procedures, dates..." className="nav-input" id="surgical" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Family History</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "family" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("family")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "family" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="family"
                                >
                                    <TextArea rows={3} placeholder="Diabetes, Heart disease, Hypertension in family..." className="nav-input" id="family" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Immunization History</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "immunization" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("immunization")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "immunization" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="immunization"
                                >
                                    <TextArea rows={2} placeholder="COVID, Hepatitis B, Tetanus status..." className="nav-input" id="immunization" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Menstrual / Obstetric History</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "menstrual" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("menstrual")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "menstrual" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="menstrual"
                                >
                                    <TextArea rows={2} placeholder="LMP, cycle regularity, G/P/A status..." className="nav-input" id="menstrual" />
                                </Form.Item>
                            </Col>
                        </Row>
                    </SectionCard>

                    <SectionCard title="Social History" color={COLORS.social} icon="🧑‍🤝‍🧑">
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Smoking" name="smoking">
                                    <Select className="nav-input" placeholder="Select" id="smoking">
                                        <Option value="Never">Never</Option>
                                        <Option value="Former">Former</Option>
                                        <Option value="Current">Current</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Pack-Years (if smoker)" name="smoking_packs">
                                    <Input placeholder="e.g. 10" type="number" className="nav-input" id="smoking_packs" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Alcohol Use" name="alcohol">
                                    <Select className="nav-input" placeholder="Select" id="alcohol">
                                        <Option value="None">None</Option>
                                        <Option value="Occasional">Occasional</Option>
                                        <Option value="Moderate">Moderate</Option>
                                        <Option value="Heavy">Heavy</Option>
                                        <Option value="Former">Former</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Tobacco / Substance Use" name="tobacco">
                                    <Select className="nav-input" placeholder="Select" id="tobacco">
                                        <Option value="None">None</Option>
                                        <Option value="Chewing tobacco">Chewing tobacco</Option>
                                        <Option value="Gutka">Gutka</Option>
                                        <Option value="Cannabis">Cannabis</Option>
                                        <Option value="Others">Others</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item label="Occupation" name="occupation">
                                    <Input placeholder="e.g. Farmer, Engineer, Homemaker..." className="nav-input" id="occupation" />
                                </Form.Item>
                            </Col>
                        </Row>
                    </SectionCard>
                    <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "20px" }}>
                        <Button
                            danger
                            onClick={handleDeletePastHistory}
                            loading={loading}
                        >
                            Delete History
                        </Button>
                        <Button
                            type="primary"
                            style={{ background: "#4527A0", borderColor: "#4527A0" }}
                            onClick={handleSavePastHistory}
                            loading={loading}
                        >
                            Save History
                        </Button>
                    </div>
                </div>
            )
        },

        {
            key: "4",
            label: "4. Assessment & Plan",
            forceRender: true,
            children: (
                <div style={{ padding: "12px 0" }}>
                    {/* Upload External Reports Section (moved here as the top card) */}
                    <SectionCard title="Upload External Reports" color={COLORS.clinical} icon="📁">
                        <Row gutter={[16, 16]} style={{ marginBottom: "20px" }}>
                            <Col xs={24} sm={6} md={6}>
                                <Form.Item label="File Description">
                                    <Input
                                        placeholder="Enter description (e.g. doctors report)"
                                        value={uploadDescription}
                                        onChange={(e) => setUploadDescription(e.target.value)}
                                    />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={6} md={6}>
                                <Form.Item label="File Remarks">
                                    <Input
                                        placeholder="Enter remarks"
                                        value={uploadRemarks}
                                        onChange={(e) => setUploadRemarks(e.target.value)}
                                    />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={6} md={6}>
                                <Form.Item label="Category">
                                    <Select
                                        value={uploadCategory}
                                        onChange={(value) => setUploadCategory(value)}
                                        style={{ width: "100%" }}
                                    >
                                        <Option value="general">General</Option>
                                        <Option value="lab">Lab Report</Option>
                                        <Option value="xray">X-Ray Report</Option>
                                        <Option value="scan">Scan Report</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={6} md={6} style={{ display: "flex", alignItems: "flex-end", paddingBottom: "24px" }}>
                                <input
                                    type="file"
                                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                                    onChange={handleReportUpload}
                                    style={{ display: "none" }}
                                    id="external-report-upload-input"
                                />
                                <label htmlFor="external-report-upload-input" style={{ width: "100%", marginBottom: 0 }}>
                                    <Button
                                        type="primary"
                                        icon={<UploadOutlined />}
                                        onClick={() => document.getElementById("external-report-upload-input").click()}
                                        style={{ background: "#1890ff", borderColor: "#1890ff", width: "100%" }}
                                        loading={loading}
                                    >
                                        Choose & Upload File
                                    </Button>
                                </label>
                            </Col>
                        </Row>
                        <div style={{ marginBottom: "20px" }}>
                            <span style={{ color: "#8c8c8c", fontSize: "12px" }}>
                                * Supports PDF, Images, Word (Max 20MB). Make sure to type remarks first if you want them saved.
                            </span>
                        </div>

                        {externalReports.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "30px", color: "#8c8c8c", border: "1px dashed #d9d9d9", borderRadius: "8px" }}>
                                No external reports uploaded for this visit yet.
                            </div>
                        ) : (
                            <div style={{ overflowX: "auto" }}>
                                <table className="table table-bordered" style={{ width: "100%", borderCollapse: "collapse" }}>
                                    <thead>
                                        <tr style={{ background: "#f5f5f5" }}>
                                            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Report Name</th>
                                            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Category</th>
                                            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Remarks</th>
                                            <th style={{ padding: "8px", border: "1px solid #ddd", width: "20%" }}>Uploaded At</th>
                                            <th style={{ padding: "8px", border: "1px solid #ddd", width: "15%", textAlign: "center" }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {externalReports.map((report, idx) => (
                                            <tr key={idx}>
                                                <td style={{ padding: "8px", border: "1px solid #ddd" }}>
                                                    <a
                                                        href={`${NODE_BASE_URL}${report.url}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        style={{ color: "#1890ff", textDecoration: "none", fontWeight: "500" }}
                                                    >
                                                        📄 {report.name}
                                                    </a>
                                                </td>
                                                <td style={{ padding: "8px", border: "1px solid #ddd" }}>
                                                    <Tag color={report.document_type === 'lab' ? 'blue' : report.document_type === 'xray' ? 'purple' : report.document_type === 'scan' ? 'green' : 'orange'}>
                                                        {(report.document_type || 'general').toUpperCase()}
                                                    </Tag>
                                                </td>
                                                <td style={{ padding: "8px", border: "1px solid #ddd", color: "#262626" }}>
                                                    {report.remarks || "-"}
                                                </td>
                                                <td style={{ padding: "8px", border: "1px solid #ddd", color: "#595959" }}>
                                                    {report.uploadedAt}
                                                </td>
                                                <td style={{ padding: "8px", border: "1px solid #ddd", textAlign: "center" }}>
                                                    <Button
                                                        type="link"
                                                        danger
                                                        icon={<DeleteOutlined />}
                                                        onClick={() => {
                                                            Swal.fire({
                                                                title: "Delete Report",
                                                                text: "Are you sure you want to delete this report?",
                                                                icon: "warning",
                                                                showCancelButton: true,
                                                                confirmButtonColor: "#d33",
                                                                cancelButtonColor: "#3085d6",
                                                                confirmButtonText: "Yes, Delete",
                                                                cancelButtonText: "No"
                                                            }).then(async (result) => {
                                                                if (result.isConfirmed) {
                                                                    const reportToDelete = report;
                                                                    if (reportToDelete.id) {
                                                                        try {
                                                                            setLoading(true);
                                                                            await axios.delete(`${NODE_BASE_URL}/doctor/delete_report/${reportToDelete.id}`);
                                                                            setExternalReports(prev => prev.filter((_, i) => i !== idx));
                                                                            message.success("Report deleted successfully!");
                                                                        } catch (err) {
                                                                            console.error(err);
                                                                            message.error("Failed to delete report from database");
                                                                        } finally {
                                                                            setLoading(false);
                                                                        }
                                                                    } else {
                                                                        setExternalReports(prev => prev.filter((_, i) => i !== idx));
                                                                        message.success("Report reference removed.");
                                                                    }
                                                                }
                                                            });
                                                        }}
                                                    >
                                                        Remove
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </SectionCard>

                    <SectionCard title="Assessment" color={COLORS.assessment} icon="📝">
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Provisional Diagnosis</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "diagnosis" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("diagnosis")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "diagnosis" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="diagnosis"
                                    rules={[{ required: true, message: "Provisional Diagnosis is required" }]}
                                >
                                    <TextArea rows={3} placeholder="Primary and differential diagnoses" className="nav-input" id="diagnosis" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <div style={{ position: "relative" }}>
                                    <Form.Item
                                        label={
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                                <span>Notes</span>
                                                <Button
                                                    type="text"
                                                    size="small"
                                                    icon={<AudioOutlined style={{ color: listeningField === "casuality_notes" ? "#ff4d4f" : "#1890ff" }} />}
                                                    onClick={() => handleListen("casuality_notes")}
                                                    title="Voice Dictation"
                                                >
                                                    {listeningField === "casuality_notes" ? "Listening..." : "Dictate"}
                                                </Button>
                                            </div>
                                        }
                                        name="casuality_notes"
                                    >
                                        <TextArea
                                            rows={3}
                                            placeholder="Triage category, resuscitation details, urgency... Type # for medicines, @ for diagnostics."
                                            className="nav-input"
                                            id="casuality_notes"
                                            onChange={handleNotesChange}
                                            onKeyDown={handleNotesKeyDown}
                                            onKeyUp={handleNotesKeyUp}
                                            onClick={handleNotesChange}
                                        />
                                    </Form.Item>
                                    {mentionTrigger && (
                                        <div className="notes-autocomplete-dropdown">
                                            <div className="autocomplete-header">
                                                {mentionTrigger === "#" ? "💊 Search Medicines" : "🧪 Search Diagnostics"}
                                                {mentionLoading && <Spin size="small" style={{ marginLeft: 8 }} />}
                                            </div>
                                            <div className="autocomplete-list">
                                                {mentionSuggestions.length === 0 ? (
                                                    <div className="autocomplete-no-results">
                                                        {mentionLoading ? "Searching..." : (mentionTrigger === "#" && mentionSearch.length < 2 ? "Type 2+ characters to search..." : "No matches found")}
                                                    </div>
                                                ) : (
                                                    mentionSuggestions.map((item, index) => {
                                                        const isSelected = index === mentionSelectedIndex;
                                                        const isMedicine = mentionTrigger === "#";
                                                        return (
                                                            <div
                                                                key={isMedicine ? item.medicine_code || index : item.id || index}
                                                                className={`autocomplete-item ${isSelected ? "active" : ""}`}
                                                                onMouseDown={(e) => {
                                                                    e.preventDefault();
                                                                    selectMentionItem(item);
                                                                }}
                                                                onMouseEnter={() => setMentionSelectedIndex(index)}
                                                            >
                                                                <span className="item-name">{item.name}</span>
                                                                {isMedicine && item.qty !== undefined && (
                                                                    <span className="item-badge" style={{ backgroundColor: item.qty > 0 ? "#E8F5E9" : "#FFEBEE", color: item.qty > 0 ? "#2E7D32" : "#B71C1C" }}>
                                                                        Stock: {item.qty}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </Col>
                        </Row>
                    </SectionCard>

                    <SectionCard title="Patient Alert / Notification Board" color="#1890ff" icon="🔔">
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: "14px", fontWeight: 600 }}>New Alert / Instruction</span>
                                <Button
                                    type="text"
                                    size="small"
                                    icon={<AudioOutlined style={{ color: listeningField === "new_notification_input" ? "#ff4d4f" : "#1890ff" }} />}
                                    onClick={() => handleListen("new_notification_input", (transcript) => {
                                        const textarea = document.getElementById("new_notification_input");
                                        if (textarea) {
                                            const curVal = textarea.value || "";
                                            textarea.value = curVal ? `${curVal.trim()} ${transcript.trim()}` : transcript.trim();
                                        }
                                    })}
                                    title="Voice Dictation"
                                >
                                    {listeningField === "new_notification_input" ? "Listening..." : "Dictate"}
                                </Button>
                            </div>
                            <TextArea
                                id="new_notification_input"
                                rows={2}
                                placeholder="Type a special instruction or clinical alert for this patient (e.g., patient is allergic to sulfa drugs, diabetic history, etc.). This will persist and show as a banner in future visits."
                            />
                            <div style={{ textAlign: "right" }}>
                                <Button
                                    type="primary"
                                    onClick={async () => {
                                        const textarea = document.getElementById("new_notification_input");
                                        const val = textarea ? textarea.value.trim() : "";
                                        if (!val) {
                                            message.warning("Please type a notification message first.");
                                            return;
                                        }
                                        try {
                                            setLoading(true);
                                            const payload = {
                                                patient_id,
                                                doctor_id: doctorId,
                                                doctor_name: doctorName,
                                                message: val
                                            };
                                            const res = await axios.post(`${NODE_BASE_URL}/doctor/save_notification`, payload);
                                            if (res.data.success) {
                                                message.success("Notification saved successfully!");
                                                if (textarea) textarea.value = "";
                                                // Refresh active notifications
                                                fetchPatientNotifications();
                                            } else {
                                                message.error("Failed to save notification.");
                                            }
                                        } catch (err) {
                                            console.error(err);
                                            message.error("Failed to save notification to database.");
                                        } finally {
                                            setLoading(false);
                                        }
                                    }}
                                >
                                    Save Alert / Notification
                                </Button>
                            </div>

                            <div style={{ marginTop: "15px" }}>
                                {(() => {
                                    const latestVital = vitalsList.length > 0 ? vitalsList[0] : null;
                                    const vitalsWarnings = latestVital ? getAbnormalVitalsWarnings(latestVital) : [];

                                    // Control banners clear/restore buttons in this block:
                                    const hasAnyActive = (allergies.filter(a => !dismissedAllergies.includes(a)).length > 0 ||
                                        medicalHistory.filter(h => !dismissedHistory.includes(h.problem_type)).length > 0 ||
                                        notifications.filter(n => !dismissedNotifications.includes(n.id)).length > 0 ||
                                        (vitalsWarnings.length > 0 && !vitalsAlertDismissed));
                                    const hasAnyDismissed = (dismissedAllergies.length > 0 ||
                                        dismissedHistory.length > 0 ||
                                        dismissedNotifications.length > 0 ||
                                        (vitalsWarnings.length > 0 && vitalsAlertDismissed));

                                    // Display list on the board card (only show notifications/alerts entered in this card):
                                    const showNotifs = notifications;
                                    const hasAnyBoardAlert = showNotifs.length > 0;

                                    return (
                                        <>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                                                <h5 style={{ fontWeight: "600", margin: 0, color: "#1890ff" }}>Active Patient Alerts</h5>
                                                <div style={{ display: "flex", gap: "8px" }}>
                                                    {hasAnyActive && (
                                                        <Button
                                                            size="small"
                                                            type="primary"
                                                            danger
                                                            onClick={() => {
                                                                setDismissedAllergies([...allergies]);
                                                                setDismissedHistory(medicalHistory.map(h => h.problem_type));
                                                                setDismissedNotifications(notifications.map(n => n.id));
                                                                setVitalsAlertDismissed(true);
                                                                message.success("All alerts cleared.");
                                                            }}
                                                            style={{ fontSize: "11px", fontWeight: "bold" }}
                                                        >
                                                            Clear All Alerts
                                                        </Button>
                                                    )}
                                                    {hasAnyDismissed && (
                                                        <Button
                                                            size="small"
                                                            onClick={() => {
                                                                setDismissedAllergies([]);
                                                                setDismissedHistory([]);
                                                                setDismissedNotifications([]);
                                                                setVitalsAlertDismissed(false);
                                                                message.success("All alerts restored.");
                                                            }}
                                                            style={{ fontSize: "11px", fontWeight: "bold" }}
                                                        >
                                                            Restore Alerts
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>

                                            {!hasAnyBoardAlert ? (
                                                <span style={{ fontStyle: "italic", color: "#8c8c8c", fontSize: "13px" }}>No active alerts set for this patient.</span>
                                            ) : (
                                                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                                    {showNotifs.map(notif => (
                                                        <div key={notif.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f5f5f5", padding: "8px 12px", borderRadius: "6px", border: "1px solid #d9d9d9" }}>
                                                            <span style={{ fontSize: "13px", color: "#333", fontWeight: "500" }}>{notif.message}</span>
                                                            <Button
                                                                type="text"
                                                                danger
                                                                size="small"
                                                                onClick={async () => {
                                                                    try {
                                                                        await axios.post(`${NODE_BASE_URL}/doctor/close_notification/${notif.id}`);
                                                                        message.success("Alert removed permanently.");
                                                                        fetchPatientNotifications();
                                                                    } catch (err) {
                                                                        console.error("Failed to delete notification:", err);
                                                                        message.error("Failed to remove alert.");
                                                                    }
                                                                }}
                                                            >
                                                                Remove
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </>
                                    );
                                })()}
                            </div>
                        </div>
                    </SectionCard>

                    {/* Medicines (Rx) Card */}
                    <SectionCard
                        title="Medicines (Rx)"
                        color={COLORS.medications}
                        icon="💊"
                        extra={
                            <Button
                                type="dashed"
                                style={{ color: "#FFF", borderColor: "#FFF", background: "transparent" }}
                                icon={<PlusOutlined />}
                                onClick={addMedicineRow}
                                title="Shortcut: Alt + A"
                            >
                                Add Medicine (Alt+A)
                            </Button>
                        }
                    >
                        <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
                            <table className="table table-bordered" style={{ width: "100%", minWidth: "800px", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ background: "#f5f5f5" }}>
                                        <th style={{ padding: "8px", border: "1px solid #ddd" }}>Medicine Name</th>
                                        <th style={{ padding: "8px", border: "1px solid #ddd", width: "10%" }}>Dosage</th>
                                        <th style={{ padding: "8px", border: "1px solid #ddd", width: "10%" }}>Type</th>
                                        <th style={{ padding: "8px", border: "1px solid #ddd", width: "22%" }}>Frequency</th>
                                        <th style={{ padding: "8px", border: "1px solid #ddd", width: "16%" }}>Duration</th>
                                        <th style={{ padding: "8px", border: "1px solid #ddd", width: "8%", textAlign: "center" }}>Qty</th>
                                        <th style={{ padding: "8px", border: "1px solid #ddd", width: "6%", textAlign: "center" }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {medicines.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" style={{ textAlign: "center", padding: "12px", color: "#8c8c8c" }}>
                                                No medicines added. Click "Add Medicine" to prescribe.
                                            </td>
                                        </tr>
                                    ) : (
                                        medicines.map((med, index) => (
                                            <tr key={index}>
                                                <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                                                    <Select
                                                        showSearch
                                                        placeholder="Search medicine"
                                                        className="nav-input"
                                                        style={{ width: "100%", minWidth: "180px" }}
                                                        popupMatchSelectWidth={false}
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
                                                                    let guessedFormat = guessFormat(value);
                                                                    let guessedFrequencyType = "STANDARD";
                                                                    let defaultFreq = "1-0-0-0 (After Food)";

                                                                    newMedicines[index] = {
                                                                        ...newMedicines[index],
                                                                        medicine_name: value,
                                                                        medicine_code: option?.key || "",
                                                                        format: guessedFormat,
                                                                        frequency_type: guessedFrequencyType,
                                                                        frequency: defaultFreq,
                                                                        total_qty: calculateTotalQty(defaultFreq, newMedicines[index].duration, guessedFrequencyType, guessedFormat)
                                                                    };
                                                                    return newMedicines;
                                                                });
                                                            };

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
                                                <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                                                    <Input
                                                        placeholder="500mg"
                                                        className="nav-input"
                                                        value={med.dosage}
                                                        onChange={(e) => updateMedicineRow(index, "dosage", e.target.value)}
                                                    />
                                                </td>
                                                <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                                                    <Select
                                                        size="small"
                                                        className="nav-input"
                                                        style={{ width: "100%" }}
                                                        value={med.frequency_type || "STANDARD"}
                                                        onChange={(val) => {
                                                            updateMedicineRow(index, "frequency_type", val);
                                                            if (val === "STANDARD") {
                                                                updateMedicineRow(index, "frequency", "1-0-0-0 (After Food)");
                                                            } else {
                                                                updateMedicineRow(index, "frequency", "");
                                                            }
                                                        }}
                                                    >
                                                        <Option value="STANDARD">STANDARD</Option>
                                                        <Option value="PERIODIC">PERIODIC</Option>
                                                        <Option value="INTERVAL">INTERVAL</Option>
                                                        <Option value="PRN">PRN</Option>
                                                        <Option value="ONCE">ONCE</Option>
                                                    </Select>
                                                </td>
                                                <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                                                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                                                        {/* Conditional inputs */}
                                                        {(med.frequency_type === "STANDARD") ? (
                                                            <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                                                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                                                    <span style={{ fontSize: "10px", color: "#8c8c8c" }}>M</span>
                                                                    <Input
                                                                        size="small"
                                                                        className="nav-input"
                                                                        style={{ width: "38px", textAlign: "center" }}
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
                                                                        style={{ width: "38px", textAlign: "center" }}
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
                                                                        style={{ width: "38px", textAlign: "center" }}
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
                                                                        style={{ width: "38px", textAlign: "center" }}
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
                                                                        style={{ width: "85px" }}
                                                                        value={med.frequency ? parseFrequency(med.frequency).food : "After Food"}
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
                                                        ) : (
                                                            <div style={{ display: "flex", gap: "4px", alignItems: "center", width: "100%" }}>
                                                                <AutoComplete
                                                                    size="small"
                                                                    style={{ flex: 1, minWidth: "150px" }}
                                                                    placeholder="Enter use time frequency..."
                                                                    value={med.frequency || ""}
                                                                    onChange={(val) => {
                                                                        updateMedicineRow(index, "frequency", val);
                                                                    }}
                                                                    options={
                                                                        med.frequency_type === "STANDARD"
                                                                            ? [
                                                                                { value: "Morning" },
                                                                                { value: "Night" },
                                                                                { value: "Morning + Night" },
                                                                                { value: "Morning + Noon + Night" },
                                                                                { value: "1-0-1" },
                                                                                { value: "1-1-1" }
                                                                            ]
                                                                            : med.frequency_type === "PERIODIC"
                                                                                ? [
                                                                                    { value: "Daily" },
                                                                                    { value: "Weekly" },
                                                                                    { value: "Monthly" },
                                                                                    { value: "Every Monday" },
                                                                                    { value: "Every 2 weeks" },
                                                                                    { value: "Every alternate day" }
                                                                                ]
                                                                                : med.frequency_type === "INTERVAL"
                                                                                    ? [
                                                                                        { value: med.format === "Syrup" ? "syrup 4 hours once use" : med.format === "Injection" ? "injection 4 hours once use" : "Every 4 hours" },
                                                                                        { value: med.format === "Syrup" ? "syrup 6 hours once use" : med.format === "Injection" ? "injection 6 hours once use" : "Every 6 hours" },
                                                                                        { value: med.format === "Syrup" ? "syrup 8 hours once use" : med.format === "Injection" ? "injection 8 hours once use" : "Every 8 hours" },
                                                                                        { value: med.format === "Syrup" ? "syrup 12 hours once use" : med.format === "Injection" ? "injection 12 hours once use" : "Every 12 hours" },
                                                                                        { value: "Every 30 minutes" }
                                                                                    ]
                                                                                    : med.frequency_type === "PRN"
                                                                                        ? [
                                                                                            { value: med.format === "Ointment" ? "ointment ext. use time" : med.format === "Ext. Use" ? "ext. use time" : "SOS" },
                                                                                            { value: "Pain tablet when required" },
                                                                                            { value: "Inhaler when wheezing" },
                                                                                            { value: "When required" },
                                                                                            { value: "As directed" }
                                                                                        ]
                                                                                        : med.frequency_type === "ONCE"
                                                                                            ? [
                                                                                                { value: "Stat" },
                                                                                                { value: med.format === "Injection" ? "One injection now" : "One tablet stat" },
                                                                                                { value: "Now" }
                                                                                            ]
                                                                                            : []
                                                                    }
                                                                    filterOption={(inputValue, option) =>
                                                                        option.value.toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
                                                                    }
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                                                    <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                                                        <Input
                                                            placeholder="5"
                                                            className="nav-input"
                                                            style={{ width: "45px", textAlign: "center" }}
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
                                                            style={{ width: "75px" }}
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
                                                <td style={{ padding: "6px", border: "1px solid #ddd", textAlign: "center" }}>
                                                    <Input
                                                        style={{ width: "45px", textAlign: "center" }}
                                                        value={med.total_qty !== undefined ? med.total_qty : (calculateTotalQty(med.frequency, med.duration, med.frequency_type, med.format) || "")}
                                                        onChange={(e) => {
                                                            updateMedicineRow(index, "total_qty", e.target.value);
                                                        }}
                                                        type="text"
                                                    />
                                                </td>
                                                <td style={{ padding: "6px", border: "1px solid #ddd", textAlign: "center" }}>
                                                    <Button
                                                        danger
                                                        size="small"
                                                        icon={<DeleteOutlined />}
                                                        onClick={() => removeMedicineRow(index)}
                                                    />
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>


                    </SectionCard>

                    {/* Diagnostics Card */}
                    <SectionCard
                        title="Diagnostics"
                        color={COLORS.visit}
                        icon="🧪"
                        extra={
                            <Button
                                type="dashed"
                                style={{ color: "#FFF", borderColor: "#FFF", background: "transparent" }}
                                icon={<PlusOutlined />}
                                onClick={addDiagnosticRow}
                                title="Shortcut: Alt + D"
                            >
                                Add Diagnostic (Alt+D)
                            </Button>
                        }
                    >
                        <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
                            <table className="table table-bordered" style={{ width: "100%", minWidth: "700px", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ background: "#f5f5f5" }}>
                                        <th style={{ padding: "8px", border: "1px solid #ddd" }}>Diagnostic / Lab Test Name</th>
                                        <th style={{ padding: "8px", border: "1px solid #ddd", width: "45%" }}>Remarks</th>
                                        <th style={{ padding: "8px", border: "1px solid #ddd", width: "8%", textAlign: "center" }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedLabTests.length === 0 ? (
                                        <tr>
                                            <td colSpan="3" style={{ textAlign: "center", padding: "12px", color: "#8c8c8c" }}>
                                                No diagnostics added. Click "Add Diagnostic" to prescribe.
                                            </td>
                                        </tr>
                                    ) : (
                                        selectedLabTests.map((test, index) => (
                                            <tr key={index}>
                                                <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                                                    <Select
                                                        showSearch
                                                        placeholder="Search lab tests"
                                                        className="nav-input"
                                                        style={{ width: "100%" }}
                                                        value={test.test_name || undefined}
                                                        onChange={(value, option) => {
                                                            setSelectedLabTests(prevTests => {
                                                                const newTests = [...prevTests];
                                                                newTests[index] = {
                                                                    ...newTests[index],
                                                                    test_name: value,
                                                                    test_code: option?.key || ""
                                                                };
                                                                return newTests;
                                                            });
                                                        }}
                                                        optionFilterProp="children"
                                                        filterOption={(input, option) =>
                                                            (option.children || '').toLowerCase().includes(input.toLowerCase())
                                                        }
                                                    >
                                                        {labTests.map((item) => (
                                                            <Option key={item.id} value={item.name}>
                                                                {item.name}
                                                            </Option>
                                                        ))}
                                                    </Select>
                                                </td>
                                                <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                                                    <Input
                                                        placeholder="Remarks"
                                                        className="nav-input"
                                                        value={test.remarks || ""}
                                                        onChange={(e) => updateDiagnosticRow(index, "remarks", e.target.value)}
                                                    />
                                                </td>
                                                <td style={{ padding: "6px", border: "1px solid #ddd", textAlign: "center" }}>
                                                    <Button
                                                        type="text"
                                                        danger
                                                        icon={<DeleteOutlined />}
                                                        onClick={() => removeDiagnosticRow(index)}
                                                    />
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </SectionCard>

                    {/* Advice & Referral Details */}
                    <SectionCard title="Management Plan" color={COLORS.plan} icon="📋">
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item
                                    label={
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                            <span>Advice</span>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === "diet_advice" ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen("diet_advice")}
                                                title="Voice Dictation"
                                            >
                                                {listeningField === "diet_advice" ? "Listening..." : "Dictate"}
                                            </Button>
                                        </div>
                                    }
                                    name="diet_advice"
                                >
                                    <TextArea rows={3} placeholder="Advice & Recommendations" className="nav-input" id="diet_advice" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                                <Form.Item label="Next Visit Date" name="next_visit_date">
                                    <DatePicker style={{ width: "100%" }} format="DD-MM-YYYY" className="nav-input" id="next_visit_date" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Form.Item label="Referral Details" name="referral_select">
                                    <Select
                                        placeholder="Select doctor or select Others to type custom details"
                                        allowClear
                                        className="nav-input"
                                        id="referral_select"
                                        showSearch
                                        filterOption={(input, option) =>
                                            (option.children || '').toLowerCase().includes(input.toLowerCase())
                                        }
                                        onChange={(val) => {
                                            if (val && val !== "Others") {
                                                form.setFieldsValue({ referral: val });
                                            } else {
                                                form.setFieldsValue({ referral: "" });
                                            }
                                        }}
                                    >
                                        <Option value="N/A">N/A</Option>
                                        {referringDoctors.map((doctor) => (
                                            <Option key={doctor.id} value={doctor.name}>
                                                {doctor.name}
                                            </Option>
                                        ))}
                                        <Option value="Others">Others (Specify)</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                        </Row>
                        {referralSelectVal === "Others" ? (
                            <Row gutter={[16, 16]}>
                                <Col span={24}>
                                    <Form.Item
                                        label="Specify Referral Details"
                                        name="referral"
                                        rules={[{ required: true, message: "Please specify referral details" }]}
                                    >
                                        <Input placeholder="Referred to: Dr. Name / Department / Hospital" className="nav-input" id="referral" />
                                    </Form.Item>
                                </Col>
                            </Row>
                        ) : (
                            <Form.Item name="referral" style={{ display: "none" }}>
                                <Input />
                            </Form.Item>
                        )}
                    </SectionCard>


                </div>
            )
        }
    ];

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
                <Spin size="large" />
            </div>
        );
    }

    return (
        <div className="container" style={{ marginTop: "10px", paddingBottom: "40px" }}>
            <style>{`
                .ant-tabs-nav-list .ant-tabs-tab-active .ant-tabs-tab-btn {
                    color: #0D6E8A !important;
                    font-weight: 700 !important;
                }
                .ant-tabs-nav-list .ant-tabs-tab-btn {
                    font-family: 'DM Sans', sans-serif;
                    font-size: 15px;
                    color: #555;
                }
                .ant-tabs-ink-bar {
                    background: #0D6E8A !important;
                    height: 3px !important;
                }
                .ant-tabs-nav {
                    margin-bottom: 20px !important;
                }
                .notes-autocomplete-dropdown {
                    position: absolute;
                    top: 100%;
                    left: 0;
                    width: 100%;
                    max-width: 500px;
                    z-index: 1050;
                    margin-top: 4px;
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    border: 1px solid rgba(200, 200, 200, 0.35);
                    border-radius: 10px;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
                    overflow: hidden;
                    animation: fadeIn 0.15s ease-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-5px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .notes-autocomplete-dropdown .autocomplete-header {
                    padding: 8px 12px;
                    font-size: 11px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    color: #8c8c8c;
                    border-bottom: 1px solid rgba(200, 200, 200, 0.2);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .notes-autocomplete-dropdown .autocomplete-list {
                    max-height: 200px;
                    overflow-y: auto;
                }
                .notes-autocomplete-dropdown .autocomplete-no-results {
                    padding: 12px;
                    text-align: center;
                    color: #bfbfbf;
                    font-style: italic;
                    font-size: 13px;
                }
                .notes-autocomplete-dropdown .autocomplete-item {
                    padding: 8px 12px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    cursor: pointer;
                    transition: background 0.1s ease, color 0.1s ease;
                    font-family: 'DM Sans', sans-serif;
                    font-size: 14px;
                }
                .notes-autocomplete-dropdown .autocomplete-item.active {
                    background: #0D6E8A;
                    color: #ffffff;
                }
                .notes-autocomplete-dropdown .autocomplete-item .item-name {
                    font-weight: 500;
                }
                .notes-autocomplete-dropdown .autocomplete-item.active .item-name {
                    color: #ffffff;
                }
                .notes-autocomplete-dropdown .autocomplete-item .item-badge {
                    padding: 2px 8px;
                    border-radius: 12px;
                    font-size: 11px;
                    font-weight: 600;
                }
                .top-right-notifications {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 9999;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    max-width: 350px;
                    max-height: calc(100vh - 40px);
                    overflow-y: auto;
                    padding-right: 6px;
                    pointer-events: auto;
                }
                .top-right-notifications::-webkit-scrollbar {
                    width: 6px;
                }
                .top-right-notifications::-webkit-scrollbar-track {
                    background: transparent;
                }
                .top-right-notifications::-webkit-scrollbar-thumb {
                    background: rgba(0, 0, 0, 0.2);
                    border-radius: 4px;
                }
                .top-right-notifications::-webkit-scrollbar-thumb:hover {
                    background: rgba(0, 0, 0, 0.4);
                }
                .small-notification-card {
                    pointer-events: auto;
                    background: #ffffff;
                    border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    padding: 12px 16px;
                    border-left: 5px solid #1890ff;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                    animation: slideIn 0.3s ease-out;
                }
                .small-notification-card.warning {
                    border-left-color: #faad14;
                }
                .small-notification-card .close-btn {
                    position: absolute;
                    top: 8px;
                    right: 8px;
                    border: none;
                    background: transparent;
                    cursor: pointer;
                    font-size: 14px;
                    color: #999;
                    line-height: 1;
                }
                .small-notification-card .close-btn:hover {
                    color: #333;
                }
                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
            `}</style>

            {/* Custom Top-Right Notifications Portal */}
            <div className="top-right-notifications">
                {/* Clear All button at the top of portal if any alerts are active */}
                {(allergies.filter(a => !dismissedAllergies.includes(a)).length > 0 ||
                    medicalHistory.filter(h => !dismissedHistory.includes(h.problem_type)).length > 0 ||
                    notifications.filter(n => !dismissedNotifications.includes(n.id)).length > 0 ||
                    (vitalsList.length > 0 && getAbnormalVitalsWarnings(vitalsList[0]).length > 0 && !vitalsAlertDismissed)) && (
                        <div style={{ pointerEvents: "auto", textAlign: "right" }}>
                            <Button
                                size="small"
                                type="primary"
                                danger
                                onClick={() => {
                                    setDismissedAllergies([...allergies]);
                                    setDismissedHistory(medicalHistory.map(h => h.problem_type));
                                    setDismissedNotifications(notifications.map(n => n.id));
                                    setVitalsAlertDismissed(true);
                                    message.success("All alerts cleared.");
                                }}
                                style={{ borderRadius: "4px", fontSize: "11px", fontWeight: "bold", boxShadow: "0 2px 6px rgba(0,0,0,0.15)" }}
                            >
                                Clear All Alerts
                            </Button>
                        </div>
                    )}

                {/* Restore Alerts button at the top of portal if alerts are dismissed and portal is empty */}
                {(allergies.filter(a => !dismissedAllergies.includes(a)).length === 0 &&
                    medicalHistory.filter(h => !dismissedHistory.includes(h.problem_type)).length === 0 &&
                    notifications.filter(n => !dismissedNotifications.includes(n.id)).length === 0 &&
                    !(vitalsList.length > 0 && getAbnormalVitalsWarnings(vitalsList[0]).length > 0 && !vitalsAlertDismissed) &&
                    (dismissedAllergies.length > 0 ||
                        dismissedHistory.length > 0 ||
                        dismissedNotifications.length > 0 ||
                        (vitalsList.length > 0 && getAbnormalVitalsWarnings(vitalsList[0]).length > 0 && vitalsAlertDismissed))) && (
                        <div style={{ pointerEvents: "auto", textAlign: "right" }}>
                            <Button
                                size="small"
                                onClick={() => {
                                    setDismissedAllergies([]);
                                    setDismissedHistory([]);
                                    setDismissedNotifications([]);
                                    setVitalsAlertDismissed(false);
                                    message.success("All alerts restored.");
                                }}
                                style={{ borderRadius: "4px", fontSize: "11px", fontWeight: "bold", boxShadow: "0 2px 6px rgba(0,0,0,0.15)" }}
                            >
                                Restore Alerts
                            </Button>
                        </div>
                    )}

                {/* Allergy Alerts in Alert Board style */}
                {allergies
                    .filter(allergy => !dismissedAllergies.includes(allergy))
                    .map((allergy, idx) => (
                        <div key={`allergy-portal-${idx}`} className="small-notification-card" style={{ borderLeft: "5px solid #f5222d", background: "#fff1f0" }}>
                            <button
                                className="close-btn"
                                onClick={() => {
                                    setDismissedAllergies([...dismissedAllergies, allergy]);
                                    message.success("Allergy alert dismissed from view.");
                                }}
                            >
                                ✕
                            </button>
                            <div style={{ fontWeight: "bold", fontSize: "14px", color: "#cf1322", marginBottom: "4px" }}>
                                ⚠️ Allergy Alert
                            </div>
                            <p style={{ margin: 0, fontSize: "13px", color: "#333", fontWeight: "500" }}>
                                Patient has allergy: <strong>{allergy}</strong>
                                {form.getFieldValue("allergy_notes") ? <span style={{ fontSize: "12px", display: "block", marginTop: "4px", color: "#555" }}>Notes: {form.getFieldValue("allergy_notes")}</span> : ""}
                            </p>
                        </div>
                    ))}

                {/* Medical History Alerts in Alert Board style */}
                {medicalHistory
                    .filter(item => !dismissedHistory.includes(item.problem_type))
                    .map((item, idx) => (
                        <div key={`history-portal-${idx}`} className="small-notification-card" style={{ borderLeft: "5px solid #1890ff", background: "#e6f7ff" }}>
                            <button
                                className="close-btn"
                                onClick={() => {
                                    setDismissedHistory([...dismissedHistory, item.problem_type]);
                                    message.success("Medical History alert dismissed.");
                                }}
                            >
                                ✕
                            </button>
                            <div style={{ fontWeight: "bold", fontSize: "14px", color: "#0050b3", marginBottom: "4px" }}>
                                🩺 Medical History Alert
                            </div>
                            <p style={{ margin: 0, fontSize: "13px", color: "#333", fontWeight: "500" }}>
                                Past History of: <strong>{item.problem_type}</strong> (Diagnosis Year: {item.year})
                            </p>
                        </div>
                    ))}

                {/* Persistent notifications */}
                {notifications
                    .filter(n => !dismissedNotifications.includes(n.id))
                    .map(notif => (
                        <div key={notif.id} className="small-notification-card">
                            <button
                                className="close-btn"
                                onClick={() => {
                                    setDismissedNotifications([...dismissedNotifications, notif.id]);
                                    message.success("Notification dismissed from view.");
                                }}
                            >
                                ✕
                            </button>
                            <div style={{ fontWeight: "bold", fontSize: "14px", color: "#1890ff", marginBottom: "4px" }}>
                                🔔 Alert Notification
                            </div>
                            <p style={{ margin: 0, fontSize: "13px", color: "#333", whiteSpace: "pre-line", paddingRight: "15px" }}>
                                {notif.message}
                            </p>
                            <small style={{ color: "#8c8c8c", marginTop: "6px", fontSize: "11px" }}>
                                Posted by {notif.doctor_name || "Doctor"} on {moment(notif.created_at).format("DD-MM-YYYY hh:mm A")}
                            </small>
                        </div>
                    ))}

                {/* Abnormal vitals alert */}
                {vitalsList.length > 0 && (() => {
                    const latestVital = vitalsList[0];
                    const warnings = getAbnormalVitalsWarnings(latestVital);
                    if (warnings.length > 0 && !vitalsAlertDismissed) {
                        return (
                            <div className="small-notification-card warning">
                                <button
                                    className="close-btn"
                                    onClick={() => {
                                        setVitalsAlertDismissed(true);
                                        message.success("Vitals warning dismissed.");
                                    }}
                                >
                                    ✕
                                </button>
                                <div style={{ fontWeight: "bold", fontSize: "14px", color: "#faad14", marginBottom: "4px" }}>
                                    ⚠️ Abnormal Vitals
                                </div>
                                <ul style={{ margin: 0, paddingLeft: "15px", fontSize: "12px", color: "#d4380d" }}>
                                    {warnings.map((w, i) => <li key={i}>{w}</li>)}
                                </ul>
                                <small style={{ color: "#8c8c8c", marginTop: "6px", fontSize: "11px" }}>
                                    Logged at {moment(latestVital.created_at).format("DD-MM-YYYY hh:mm A")}
                                </small>
                            </div>
                        );
                    }
                    return null;
                })()}
            </div>

            <h3 style={{ textAlign: "center", marginBottom: "15px", color: "#1f1f1fff" }}>
                PRESCRIPTION & PATIENT ENTRY
            </h3>

            {/* Patient Information Card */}
            <Card
                title={<h4 style={{ color: "#b01c01ff", margin: 0 }}>Patient Information</h4>}
                extra={
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                        <Button
                            type="primary"
                            style={{ background: "#52c41a", borderColor: "#52c41a" }}
                            icon={<FolderOpenOutlined />}
                            onClick={() => setUploadedFilesModalOpen(true)}
                        >
                            Uploaded Files ({externalReports.length})
                        </Button>
                        <Button type="primary" onClick={handleLastLabReportClick}>
                            Lab Test Report
                        </Button>
                        <Button type="primary" onClick={fetchXrayList}>
                            Xray Report
                        </Button>
                        <Button type="primary" onClick={fetchScanReportsList}>
                            Scan Report
                        </Button>
                        <Button type="primary" onClick={handleLastMedicineBillClick}>
                            Medicines Bills List
                        </Button>
                        <Button icon={<ReloadOutlined />} onClick={handleRefreshForm} title="Clear Form (Alt+C)">

                        </Button>
                        <Button type="primary" icon={<HistoryOutlined />} onClick={() => { fetchPreviousHistory(); fetchMedicinesBills(); labBillList(); }} title="Previous History (Alt+H)">

                        </Button>
                    </div>
                }
                style={{ marginBottom: "15px" }}
            >
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} md={5}>
                        <strong>Patient ID:</strong> {patientInfo?.patient_id}
                    </Col>
                    <Col xs={24} sm={12} md={5}>
                        <strong>Name:</strong> {patientInfo?.first_name} {patientInfo?.last_name}
                    </Col>
                    <Col xs={24} sm={12} md={5}>
                        <strong>Age/Gender:</strong> {patientInfo?.age} / {patientInfo?.gender}
                    </Col>
                    <Col xs={24} sm={12} md={5}>
                        <strong>Phone:</strong> {patientInfo?.mobile_number}
                    </Col>
                    <Col xs={24} sm={12} md={4}>
                        <strong>Visit No:</strong> {patientInfo?.visit_id}
                    </Col>
                </Row>
            </Card>

            {/* Form & Tabs */}
            <Form form={form} layout="vertical" preserve={true} onFinish={handleSavePrescription}>
                <Tabs
                    activeKey={activeTabKey}
                    onChange={setActiveTabKey}
                    items={tabItems}
                    tabBarExtraContent={
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", paddingRight: "8px", flexWrap: "wrap" }}>
                            <Form.Item name="doctor_consultation_fees" valuePropName="checked" noStyle style={{ marginBottom: 0 }}>
                                <Checkbox
                                    onChange={handleConsultationFeeChange}
                                    style={{ fontWeight: "800", color: "#333", fontSize: "14px" }}
                                    checked={doctorFeesAdd == 1 ? true : false}
                                    disabled={doctorFeesDisable == 1 ? true : false}
                                >
                                    Doctor Consultation Fees
                                </Checkbox>
                            </Form.Item>
                            {/* <Form.Item name="consultation_fee_type" noStyle style={{ marginBottom: 0 }}>
                                <Select
                                    placeholder="Select Type"
                                    allowClear
                                    style={{ width: 160 }}
                                    size="small"
                                >
                                    <Option value="First Visit">First Visit</Option>
                                    <Option value="Follow-up">Follow-up</Option>
                                    <Option value="Emergency">Emergency</Option>
                                    <Option value="Specialist">Specialist</Option>
                                    <Option value="Free">Free</Option>
                                </Select>
                            </Form.Item> */}
                        </div>
                    }
                    style={{ background: "#fff", padding: "16px", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                />

                {/* Form Actions */}
                <Row gutter={[16, 16]} style={{ marginTop: "20px" }}>
                    <Col xs={24} sm={8}>
                        <Button
                            type="primary"
                            size="large"
                            block
                            htmlType="submit"
                            icon={<SaveOutlined />}
                            loading={loading}
                            title="Shortcut: Alt + S or F10"
                        >
                            Save Entry (Alt+S)
                        </Button>
                    </Col>
                    <Col xs={24} sm={8}>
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
                    <Col xs={24} sm={8}>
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

            {/* Doctor Change History Modal */}
            <Modal
                title="Doctor Assignment Change History"
                open={doctorHistoryModalVisible}
                onCancel={() => setDoctorHistoryModalVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setDoctorHistoryModalVisible(false)}>
                        Close
                    </Button>
                ]}
                width={800}
            >
                <AntTable
                    dataSource={doctorHistory}
                    rowKey="id"
                    loading={doctorHistoryLoading}
                    pagination={{ pageSize: 5 }}
                    size="small"
                    bordered
                >
                    <AntTable.Column
                        title="Visit ID"
                        dataIndex="visit_id"
                        key="visit_id"
                    />
                    <AntTable.Column
                        title="Old Doctor"
                        dataIndex="old_doctor_name"
                        key="old_doctor_name"
                        render={(text) => text || "N/A"}
                    />
                    <AntTable.Column
                        title="New Doctor"
                        dataIndex="new_doctor_name"
                        key="new_doctor_name"
                    />
                    <AntTable.Column
                        title="Changed By"
                        dataIndex="changed_by"
                        key="changed_by"
                    />
                    <AntTable.Column
                        title="Changed At"
                        dataIndex="changed_at"
                        key="changed_at"
                        render={(val) => val ? moment(val).format("YYYY-MM-DD HH:mm:ss") : "N/A"}
                    />
                </AntTable>
            </Modal>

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
                        title="Doctor Name"
                        dataIndex="doctor_name"
                        key="doctor_name"
                        render={(text) => text || "N/A"}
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
                            <h2 style={{ color: "#1f1f1fff" }}>Trinity Scans And Labs</h2>
                            <p style={{ margin: 0 }}>Dr. M.N. Menon Layout, Thadagam road, TVS Nagar, Coimbatore – 641025.</p>
                            <p style={{ margin: 0 }}>PH No: 90426 55285 | trinityscanslabs108@gmail.com</p>
                            <hr style={{ margin: '10px 0' }} />
                        </div>
                        <Row style={{ marginBottom: '20px' }}>
                            <Col span={12}>
                                <strong>Patient Name:</strong> {patientInfo?.first_name} {patientInfo?.last_name}<br />
                                <strong>Age/Gender:</strong> {patientInfo?.age} / {patientInfo?.gender}<br />
                                <strong>Patient ID:</strong> {patient_id}
                            </Col>
                            <Col span={12} style={{ textAlign: 'right' }}>
                                <strong>Doctor:</strong> {selectedRecord.doctor_name || doctorName}<br />
                                <strong>Date:</strong> {moment(selectedRecord.visit_date).format("DD-MM-YYYY hh:mm A")}<br />
                                <strong>Visit ID:</strong> {selectedRecord.visit_id}
                            </Col>
                        </Row>
                        <hr style={{ marginBottom: '20px' }} />

                        <div style={{ marginBottom: '15px' }}>
                            <strong>Clinical Findings (Vitals):</strong><br />
                            BP: {selectedRecord.bp_systolic ? `${selectedRecord.bp_systolic}/${selectedRecord.bp_diastolic}` : selectedRecord.bp || "N/A"} mmHg | Pulse: {selectedRecord.pulse || "N/A"} bpm | SpO2: {selectedRecord.spo2 ? `${selectedRecord.spo2}%` : "N/A"} | Temp: {selectedRecord.temperature || "N/A"} | Weight: {selectedRecord.weight || "N/A"} kg | Height: {selectedRecord.height ? `${selectedRecord.height} cm` : "N/A"} | BMI: {selectedRecord.bmi || "N/A"} | GRBS: {selectedRecord.grbs || "N/A"} mg/dl
                        </div>

                        {/* Allergies & Medical History */}
                        {((selectedRecord.allergies && selectedRecord.allergies.length > 0) || selectedRecord.allergy_notes || selectedRecord.pmh || selectedRecord.surgical || selectedRecord.family || selectedRecord.immunization || selectedRecord.menstrual) && (
                            <div style={{ marginBottom: '15px' }}>
                                <strong>Allergies & Medical History:</strong><br />
                                <div style={{ paddingLeft: '15px', marginTop: '3px' }}>
                                    {selectedRecord.allergies && selectedRecord.allergies.length > 0 && (
                                        <div><strong>Allergies:</strong> {Array.isArray(selectedRecord.allergies) ? selectedRecord.allergies.join(", ") : selectedRecord.allergies}</div>
                                    )}
                                    {selectedRecord.allergy_notes && (
                                        <div><strong>Reaction Details:</strong> {selectedRecord.allergy_notes}</div>
                                    )}
                                    {selectedRecord.pmh && (
                                        <div>
                                            <strong>Past Medical History:</strong> {(() => {
                                                try {
                                                    const parsed = JSON.parse(selectedRecord.pmh);
                                                    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                                                        let parts = [];
                                                        if (parsed.pmh_general && parsed.pmh_general.trim() !== "") {
                                                            parts.push(parsed.pmh_general.trim());
                                                        }
                                                        if (parsed.problem_list && parsed.problem_list.length > 0) {
                                                            const listText = parsed.problem_list.map(item =>
                                                                `${item.problem_type}${item.year && item.year !== "-" ? ` (${item.year})` : ""}${item.comments ? `: ${item.comments}` : ""}`
                                                            ).join("; ");
                                                            parts.push(listText);
                                                        }
                                                        return parts.join("; ");
                                                    } else if (Array.isArray(parsed)) {
                                                        return parsed.map(item =>
                                                            `${item.problem_type}${item.year && item.year !== "-" ? ` (${item.year})` : ""}${item.comments ? `: ${item.comments}` : ""}`
                                                        ).join("; ");
                                                    }
                                                } catch (e) { }
                                                return selectedRecord.pmh;
                                            })()}
                                        </div>
                                    )}
                                    {selectedRecord.surgical && (
                                        <div><strong>Surgical History:</strong> {selectedRecord.surgical}</div>
                                    )}
                                    {selectedRecord.family && (
                                        <div><strong>Family History:</strong> {selectedRecord.family}</div>
                                    )}
                                    {selectedRecord.immunization && (
                                        <div><strong>Immunization:</strong> {selectedRecord.immunization}</div>
                                    )}
                                    {selectedRecord.menstrual && (
                                        <div><strong>Menstrual / Obstetric:</strong> {selectedRecord.menstrual}</div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Social History */}
                        {(selectedRecord.smoking || selectedRecord.alcohol || selectedRecord.tobacco || selectedRecord.occupation) && (
                            <div style={{ marginBottom: '15px' }}>
                                <strong>Social History:</strong><br />
                                <div style={{ paddingLeft: '15px', marginTop: '3px' }}>
                                    {[
                                        selectedRecord.smoking ? `Smoking: ${selectedRecord.smoking}${selectedRecord.smoking_packs ? ` (${selectedRecord.smoking_packs} pack-years)` : ""}` : null,
                                        selectedRecord.alcohol ? `Alcohol Use: ${selectedRecord.alcohol}` : null,
                                        selectedRecord.tobacco ? `Tobacco/Substance: ${selectedRecord.tobacco}` : null,
                                        selectedRecord.occupation ? `Occupation: ${selectedRecord.occupation}` : null
                                    ].filter(Boolean).join(" | ")}
                                </div>
                            </div>
                        )}

                        {/* Clinical Examination & History */}
                        {(selectedRecord.symptoms || selectedRecord.hopi || selectedRecord.general_examination) && (
                            <div style={{ marginBottom: '15px' }}>
                                <strong>Clinical Examination & History:</strong><br />
                                <div style={{ paddingLeft: '15px', marginTop: '3px' }}>
                                    {selectedRecord.symptoms && (
                                        <div><strong>Symptoms:</strong> {selectedRecord.symptoms}</div>
                                    )}
                                    {selectedRecord.hopi && (
                                        <div><strong>HOPI:</strong> {selectedRecord.hopi}</div>
                                    )}
                                    {selectedRecord.general_examination && (
                                        <div><strong>General Examination:</strong> {selectedRecord.general_examination}</div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Systemic Examination */}
                        {(selectedRecord.respiratory || selectedRecord.cvs || selectedRecord.cns || selectedRecord.pa || selectedRecord.systemic_others) && (
                            <div style={{ marginBottom: '15px' }}>
                                <strong>Systemic Examination:</strong><br />
                                <div style={{ paddingLeft: '15px', marginTop: '3px' }}>
                                    {selectedRecord.respiratory && (
                                        <div><strong>Respiratory System:</strong> {selectedRecord.respiratory}</div>
                                    )}
                                    {selectedRecord.cvs && (
                                        <div><strong>Cardiovascular System:</strong> {selectedRecord.cvs}</div>
                                    )}
                                    {selectedRecord.cns && (
                                        <div><strong>Nervous System (CNS):</strong> {selectedRecord.cns}</div>
                                    )}
                                    {selectedRecord.pa && (
                                        <div><strong>Per Abdomen (P/A):</strong> {selectedRecord.pa}</div>
                                    )}
                                    {selectedRecord.systemic_others && (
                                        <div><strong>Other Systemic Exam:</strong> {selectedRecord.systemic_others}</div>
                                    )}
                                </div>
                            </div>
                        )}

                        {selectedRecord.diagnosis && (
                            <div style={{ marginBottom: '15px' }}>
                                <strong>Provisional Diagnosis:</strong><br />
                                <p style={{ whiteSpace: 'pre-line', marginBottom: 0, paddingLeft: '15px' }}>{selectedRecord.diagnosis}</p>
                            </div>
                        )}

                        {selectedRecord.casuality_notes && (
                            <div style={{ marginBottom: '15px' }}>
                                <strong>Notes:</strong><br />
                                <p style={{ whiteSpace: 'pre-line', marginBottom: 0, paddingLeft: '15px' }}>{selectedRecord.casuality_notes}</p>
                            </div>
                        )}
                        {(() => {
                            let notesMeds = [];
                            try {
                                notesMeds = typeof selectedRecord.new_medicines === 'string'
                                    ? JSON.parse(selectedRecord.new_medicines || '[]')
                                    : (selectedRecord.new_medicines || []);
                            } catch (e) { }

                            const mappedNotesMeds = notesMeds.map(m => ({
                                medicine_code: m.medicine_code,
                                medicine_name: m.name,
                                dosage: "-",
                                frequency: "-",
                                duration: "-",
                                total_qty: "-"
                            }));

                            const allMeds = [
                                ...(selectedRecord.medicines || []),
                                ...mappedNotesMeds
                            ];

                            return (
                                <div style={{ marginBottom: '15px' }}>
                                    <strong>Rx:</strong><br />
                                    {allMeds.length > 0 ? (
                                        <table style={{ width: '100%', marginTop: '10px', borderCollapse: 'collapse', fontSize: '14px' }} border="1" cellPadding="5">
                                            <thead>
                                                <tr style={{ backgroundColor: '#f5f5f5', textAlign: 'left' }}>
                                                    <th style={{ width: '5%' }}>S.No</th>
                                                    <th style={{ width: '40%' }}>Medicine Name</th>
                                                    <th style={{ width: '15%' }}>Dosage</th>
                                                    <th style={{ width: '20%' }}>Frequency</th>
                                                    <th style={{ width: '10%' }}>Duration</th>
                                                    <th style={{ width: '10%' }}>Qty</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {allMeds.map((med, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{med.medicine_name}</td>
                                                        <td>{med.dosage}</td>
                                                        <td>{med.frequency}</td>
                                                        <td>{med.duration}</td>
                                                        <td>{med.total_qty || calculateTotalQty(med.frequency, med.duration, med.frequency_type, med.format) || "-"}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : "N/A"}
                                </div>
                            );
                        })()}

                        {selectedRecord.otc && (
                            <div style={{ marginBottom: '15px' }}>
                                <strong>OTC / Supplements / Herbal:</strong><br />
                                <p style={{ whiteSpace: 'pre-line', marginBottom: 0, paddingLeft: '15px' }}>{selectedRecord.otc}</p>
                            </div>
                        )}

                        <hr style={{ margin: '15px 0' }} />

                        {(() => {
                            let notesDiag = [];
                            try {
                                notesDiag = typeof selectedRecord.lab_investigations === 'string'
                                    ? JSON.parse(selectedRecord.lab_investigations || '[]')
                                    : (selectedRecord.lab_investigations || []);
                            } catch (e) { }

                            const mappedNotesDiag = notesDiag.map(t => ({
                                test_code: t.id,
                                test_name: t.name
                            }));

                            const allDiag = [
                                ...(selectedRecord.lab_tests || []),
                                ...mappedNotesDiag
                            ];

                            if (allDiag.length > 0) {
                                return (
                                    <div style={{ marginBottom: '15px' }}>
                                        <strong>Diagnostics:</strong><br />
                                        <table style={{ width: '100%', marginTop: '10px', borderCollapse: 'collapse', fontSize: '14px' }} border="1" cellPadding="5">
                                            <thead>
                                                <tr style={{ backgroundColor: '#f5f5f5', textAlign: 'left' }}>
                                                    <th style={{ width: '10%' }}>S.No</th>
                                                    <th style={{ width: '55%' }}>Diagnostic / Lab Test Name</th>
                                                    <th style={{ width: '35%' }}>Remarks</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {allDiag.map((test, i) => {
                                                    const testName = typeof test === 'string' ? test : (test.test_name || test.name || "Unknown");
                                                    const remarks = typeof test === 'object' ? (test.remarks || "-") : "-";
                                                    return (
                                                        <tr key={i}>
                                                            <td>{i + 1}</td>
                                                            <td>{testName}</td>
                                                            <td>{remarks}</td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                );
                            }
                            return null;
                        })()}

                        {selectedRecord.external_reports && selectedRecord.external_reports.length > 0 && (
                            <div style={{ marginBottom: '15px' }}>
                                <strong>Uploaded External Reports:</strong><br />
                                <ul style={{ paddingLeft: '20px', marginBottom: 0 }}>
                                    {selectedRecord.external_reports.map((report, i) => (
                                        <li key={i}>
                                            <a
                                                href={`${NODE_BASE_URL}${report.url}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{ color: "#1890ff", textDecoration: "none" }}
                                            >
                                                📄 {report.name} ({report.uploadedAt || "N/A"})
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div style={{ marginBottom: '30px' }}>
                            <strong>Advice:</strong><br />
                            {selectedRecord.diet_advice && <div style={{ marginTop: '5px' }}>Diet: {selectedRecord.diet_advice}</div>}
                            {selectedRecord.rest_advice && <div style={{ marginTop: '5px' }}>Rest: {selectedRecord.rest_advice}</div>}
                            {selectedRecord.referral && <div style={{ marginTop: '5px' }}>Referral: {selectedRecord.referral}</div>}
                            {selectedRecord.next_visit_date && <div style={{ marginTop: '5px' }}>Next Visit: {moment(selectedRecord.next_visit_date).format("DD-MM-YYYY")}</div>}
                        </div>

                        <div style={{ textAlign: 'right', marginTop: '40px' }}>
                            <strong>{selectedRecord.doctor_name || doctorName}</strong><br />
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
                {/* <div style={{ marginBottom: "20px", background: "#f5f5f5", padding: "15px", borderRadius: "6px" }}>
                    <h5 style={{ fontWeight: "bold", marginBottom: "10px", color: "#1890ff" }}>Upload Outside Lab Report</h5>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} sm={8} md={9}>
                            <Form.Item label="Report Description" style={{ marginBottom: 0 }}>
                                <Input
                                    placeholder="Enter description for this report"
                                    value={labUploadDescription}
                                    onChange={(e) => setLabUploadDescription(e.target.value)}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={8} md={9}>
                            <Form.Item label="Report Remarks" style={{ marginBottom: 0 }}>
                                <Input
                                    placeholder="Enter remarks for this report"
                                    value={labUploadRemarks}
                                    onChange={(e) => setLabUploadRemarks(e.target.value)}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={8} md={6} style={{ display: "flex", alignItems: "flex-end" }}>
                            <input
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                        handleOutsideReportUpload(file, 'lab', labUploadDescription, labUploadRemarks, setLabUploadRemarks, setLabUploadDescription);
                                    }
                                }}
                                style={{ display: "none" }}
                                id="modal-lab-report-upload-input"
                            />
                            <label htmlFor="modal-lab-report-upload-input" style={{ width: "100%", marginBottom: 0 }}>
                                <Button
                                    type="primary"
                                    icon={<UploadOutlined />}
                                    onClick={() => document.getElementById("modal-lab-report-upload-input").click()}
                                    style={{ background: "#1890ff", borderColor: "#1890ff", width: "100%" }}
                                    loading={loading}
                                >
                                    Upload Lab Report
                                </Button>
                            </label>
                        </Col>
                    </Row>
                    <span style={{ display: "block", marginTop: "8px", color: "#8c8c8c", fontSize: "12px" }}>
                        * Supports PDF, Images, Word (Max 20MB). Enter description and remarks first, then select the file to upload.
                    </span>
                </div> */}

                {(() => {
                    const combinedLabReports = [
                        ...labBills.map(item => ({
                            key: `internal_${item.lab_report_id}`,
                            id: item.lab_report_id,
                            date: item.created_at || "",
                            particulars: item.particulars || "Lab Test Report",
                            isExternal: false,
                            remarksKey: item.lab_report_id,
                            rawItem: item
                        })),
                        ...externalReports.filter(r => r.document_type === 'lab').map(r => ({
                            key: `external_${r.id}`,
                            id: r.id,
                            date: r.uploadedAt || "",
                            particulars: r.name || "External Lab Report",
                            isExternal: true,
                            remarksKey: r.id,
                            url: r.url,
                            remarks: r.remarks,
                            rawItem: r
                        }))
                    ].sort(sortReportsByDate);

                    return (
                        <AntTable
                            dataSource={combinedLabReports}
                            rowKey="key"
                            pagination={{ pageSize: 10 }}
                            expandable={{
                                expandedRowRender: (record) => {
                                    if (record.isExternal) return null;
                                    return (
                                        <div style={{ margin: "10px 0", padding: "10px", background: "#f9f9f9", borderRadius: "4px", border: "1px solid #e8e8e8" }}>
                                            <h5 style={{ fontWeight: "bold", marginBottom: "8px", color: "#1890ff" }}>Report Details for Lab Report ID: {record.id}</h5>
                                            <LabDetailsTable reportId={record.id} />
                                        </div>
                                    );
                                },
                                rowExpandable: (record) => !record.isExternal && !!record.id,
                            }}
                        >
                            <AntTable.Column
                                title="DATE"
                                render={(_, record) => {
                                    const parsedDate = record.date;
                                    if (!parsedDate) return "-";
                                    let m = moment(parsedDate, [
                                        "DD-MM-YYYY HH:mm:ss",
                                        "DD-MM-YYYY hh:mm A",
                                        "YYYY-MM-DD HH:mm:ss",
                                        "DD-MM-YYYY",
                                        "YYYY-MM-DD",
                                        "YYYY-MM-DDTHH:mm:ss.sssZ"
                                    ]);
                                    return m.isValid() ? m.format("DD-MM-YYYY") : parsedDate;
                                }}
                                width={120}
                            />
                            <AntTable.Column
                                title="Particulars"
                                render={(_, record) => {
                                    return record.particulars;
                                }}
                            />
                            <AntTable.Column
                                title="Action"
                                width={180}
                                render={(_, record) => {
                                    if (record.isExternal) {
                                        return (
                                            <div style={{ display: "flex", gap: "5px" }}>
                                                <Button
                                                    type="primary"
                                                    size="small"
                                                    style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                                                    onClick={() => window.open(`${NODE_BASE_URL}${record.url}`, "_blank")}
                                                >
                                                    View
                                                </Button>
                                                <Button
                                                    type="link"
                                                    danger
                                                    size="small"
                                                    icon={<DeleteOutlined />}
                                                    onClick={() => {
                                                        Swal.fire({
                                                            title: "Delete Report",
                                                            text: "Are you sure you want to delete this report?",
                                                            icon: "warning",
                                                            showCancelButton: true,
                                                            confirmButtonColor: "#d33",
                                                            cancelButtonColor: "#3085d6",
                                                            confirmButtonText: "Yes, Delete",
                                                            cancelButtonText: "No"
                                                        }).then(async (result) => {
                                                            if (result.isConfirmed) {
                                                                try {
                                                                    setLoading(true);
                                                                    await axios.delete(`${NODE_BASE_URL}/doctor/delete_report/${record.id}`);
                                                                    setExternalReports(prev => prev.filter(r => r.id !== record.id));
                                                                    message.success("Report deleted successfully!");
                                                                } catch (err) {
                                                                    console.error(err);
                                                                    message.error("Failed to delete report");
                                                                } finally {
                                                                    setLoading(false);
                                                                }
                                                            }
                                                        });
                                                    }}
                                                >
                                                    Remove
                                                </Button>
                                            </div>
                                        );
                                    }
                                    return (
                                        <div style={{ display: 'flex', gap: '5px' }}>
                                            <Button
                                                type="primary"
                                                size="small"
                                                style={{ backgroundColor: '#20c997', borderColor: '#20c997' }}
                                                onClick={() => {
                                                    window.open(`${PUBLIC_URL}/total_lab_print/${record.id}`, '_blank');
                                                }}
                                            >
                                                View
                                            </Button>
                                            {/* <Button
                                                type="primary"
                                                size="small"
                                                style={{ backgroundColor: '#20c997', borderColor: '#20c997' }}
                                                onClick={() => {
                                                    window.open(`${PUBLIC_URL}/demo_print/${record.id}`, '_blank');
                                                }}
                                            >
                                                Demo
                                            </Button> */}
                                        </div>
                                    );
                                }}
                            />
                            <AntTable.Column
                                title="Doctors Notes"
                                render={(_, record) => {
                                    const historyList = record.isExternal ? (externalRemarks[record.id] || []) : (labRemarks[record.id] || []);
                                    const latestEntry = historyList[0];
                                    const remarkVal = editingRemarks[record.id] !== undefined ? editingRemarks[record.id] : (latestEntry?.remarks || "");

                                    return (
                                        <div>
                                            {latestEntry && (
                                                <div style={{ fontSize: '10px', color: '#8c8c8c', marginBottom: '2px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span>By: {latestEntry.created_by} ({moment(latestEntry.created_at).format("DD-MM-YYYY hh:mm A")})</span>
                                                    {historyList.length > 1 && (
                                                        <Popover
                                                            content={
                                                                <div style={{ maxHeight: '200px', overflowY: 'auto', width: '450px' }}>
                                                                    {historyList.map((h, i) => (
                                                                        <div key={i} style={{ borderBottom: '1px solid #f0f0f0', padding: '5px 0' }}>
                                                                            <div style={{ fontWeight: 'bold', fontSize: '11px' }}>{h.created_by || "Doctor"} <span style={{ fontWeight: 'normal', color: '#999', fontSize: '10px' }}>({moment(h.created_at).format("DD-MM-YYYY hh:mm A")})</span></div>
                                                                            <div style={{ fontSize: '12px', whiteSpace: 'pre-wrap' }}>{h.remarks}</div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            }
                                                            title="Remarks History"
                                                            trigger="click"
                                                        >
                                                            <a style={{ fontSize: '10px', marginLeft: '5px' }}>History ({historyList.length})</a>
                                                        </Popover>
                                                    )}
                                                </div>
                                            )}
                                            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                                <TextArea
                                                    placeholder="Notes..."
                                                    value={remarkVal}
                                                    onChange={(e) => {
                                                        setEditingRemarks({
                                                            ...editingRemarks,
                                                            [record.id]: e.target.value
                                                        });
                                                    }}
                                                    autoSize={{ minRows: 1, maxRows: 6 }}
                                                    style={{ width: '180px', resize: 'none' }}
                                                />
                                                <Button
                                                    type="text"
                                                    size="small"
                                                    icon={<AudioOutlined style={{ color: listeningField === `lab_remark_${record.id}` ? "#ff4d4f" : "#1890ff" }} />}
                                                    onClick={() => handleListen(`lab_remark_${record.id}`, (transcript) => {
                                                        const curVal = remarkVal || "";
                                                        setEditingRemarks({
                                                            ...editingRemarks,
                                                            [record.id]: curVal ? `${curVal.trim()} ${transcript.trim()}` : transcript.trim()
                                                        });
                                                    })}
                                                    title="Voice Dictation"
                                                />
                                                <Button
                                                    type="primary"
                                                    size="small"
                                                    style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                                                    onClick={() => {
                                                        handleSaveRemark(record.id, record.isExternal ? 'external' : 'lab', remarkVal);
                                                    }}
                                                >
                                                    Save
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                }}
                            />
                        </AntTable>
                    );
                })()}
            </Modal>

            {/* Medicines Bills Modal */}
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
                                onClick={() => handleViewBill(record.id, 1)}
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
                    handleInvoiceMedicines={() => { }}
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
                {/* <div style={{ marginBottom: "20px", background: "#f5f5f5", padding: "15px", borderRadius: "6px" }}>
                    <h5 style={{ fontWeight: "bold", marginBottom: "10px", color: "#722ed1" }}>Upload Outside Xray Report</h5>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} sm={8} md={9}>
                            <Form.Item label="Report Description" style={{ marginBottom: 0 }}>
                                <Input
                                    placeholder="Enter description for this report"
                                    value={xrayUploadDescription}
                                    onChange={(e) => setXrayUploadDescription(e.target.value)}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={8} md={9}>
                            <Form.Item label="Report Remarks" style={{ marginBottom: 0 }}>
                                <Input
                                    placeholder="Enter remarks for this report"
                                    value={xrayUploadRemarks}
                                    onChange={(e) => setXrayUploadRemarks(e.target.value)}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={8} md={6} style={{ display: "flex", alignItems: "flex-end" }}>
                            <input
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                        handleOutsideReportUpload(file, 'xray', xrayUploadDescription, xrayUploadRemarks, setXrayUploadRemarks, setXrayUploadDescription);
                                    }
                                }}
                                style={{ display: "none" }}
                                id="modal-xray-report-upload-input"
                            />
                            <label htmlFor="modal-xray-report-upload-input" style={{ width: "100%", marginBottom: 0 }}>
                                <Button
                                    type="primary"
                                    icon={<UploadOutlined />}
                                    onClick={() => document.getElementById("modal-xray-report-upload-input").click()}
                                    style={{ background: "#722ed1", borderColor: "#722ed1", width: "100%" }}
                                    loading={loading}
                                >
                                    Upload Xray Report
                                </Button>
                            </label>
                        </Col>
                    </Row>
                    <span style={{ display: "block", marginTop: "8px", color: "#8c8c8c", fontSize: "12px" }}>
                        * Supports PDF, Images, Word (Max 20MB). Enter description and remarks first, then select the file to upload.
                    </span>
                </div> */}

                {(() => {
                    const combinedXrayReports = [
                        ...xrayList.map(item => ({
                            key: `internal_${item.charge_id}`,
                            id: item.charge_id,
                            date: item.order_date || "",
                            particulars: item.act_description || "X-Ray Report",
                            isExternal: false,
                            remarksKey: item.charge_id,
                            billId: item.bill_id,
                            status: item.status,
                            rawItem: item
                        })),
                        ...externalReports.filter(r => r.document_type === 'xray').map(r => ({
                            key: `external_${r.id}`,
                            id: r.id,
                            date: r.uploadedAt || "",
                            particulars: r.name || "External Xray",
                            isExternal: true,
                            remarksKey: r.id,
                            url: r.url,
                            remarks: r.remarks,
                            rawItem: r
                        }))
                    ].sort(sortReportsByDate);

                    return (
                        <AntTable
                            dataSource={combinedXrayReports}
                            rowKey="key"
                            loading={loading}
                            pagination={{ pageSize: 10 }}
                        >
                            <AntTable.Column
                                title="DATE"
                                render={(_, record) => {
                                    const parsedDate = record.date;
                                    if (!parsedDate) return "-";
                                    let m = moment(parsedDate, [
                                        "DD-MM-YYYY HH:mm:ss",
                                        "DD-MM-YYYY hh:mm A",
                                        "YYYY-MM-DD HH:mm:ss",
                                        "DD-MM-YYYY",
                                        "YYYY-MM-DD",
                                        "YYYY-MM-DDTHH:mm:ss.sssZ"
                                    ]);
                                    return m.isValid() ? m.format("DD-MM-YYYY") : parsedDate;
                                }}
                                width={120}
                            />
                            <AntTable.Column
                                title="Particulars"
                                render={(_, record) => {
                                    return record.particulars;
                                }}
                            />
                            <AntTable.Column
                                title="Action"
                                width={180}
                                render={(_, record) => {
                                    if (record.isExternal) {
                                        return (
                                            <div style={{ display: "flex", gap: "5px" }}>
                                                <Button
                                                    type="primary"
                                                    size="small"
                                                    style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                                                    onClick={() => window.open(`${NODE_BASE_URL}${record.url}`, "_blank")}
                                                >
                                                    View
                                                </Button>
                                                <Button
                                                    type="link"
                                                    danger
                                                    size="small"
                                                    icon={<DeleteOutlined />}
                                                    onClick={() => {
                                                        Swal.fire({
                                                            title: "Delete Report",
                                                            text: "Are you sure you want to delete this report?",
                                                            icon: "warning",
                                                            showCancelButton: true,
                                                            confirmButtonColor: "#d33",
                                                            cancelButtonColor: "#3085d6",
                                                            confirmButtonText: "Yes, Delete",
                                                            cancelButtonText: "No"
                                                        }).then(async (result) => {
                                                            if (result.isConfirmed) {
                                                                try {
                                                                    setLoading(true);
                                                                    await axios.delete(`${NODE_BASE_URL}/doctor/delete_report/${record.id}`);
                                                                    setExternalReports(prev => prev.filter(r => r.id !== record.id));
                                                                    message.success("Report deleted successfully!");
                                                                } catch (err) {
                                                                    console.error(err);
                                                                    message.error("Failed to delete report");
                                                                } finally {
                                                                    setLoading(false);
                                                                }
                                                            }
                                                        });
                                                    }}
                                                >
                                                    Remove
                                                </Button>
                                            </div>
                                        );
                                    }
                                    return (
                                        <Button
                                            type="primary"
                                            size="small"
                                            style={{ backgroundColor: '#20c997', borderColor: '#20c997' }}
                                            onClick={() => fetchXrayNotes(record.billId, record.particulars)}
                                        >
                                            View
                                        </Button>
                                    );
                                }}
                            />
                            <AntTable.Column
                                title="Doctors Notes"
                                render={(_, record) => {
                                    const historyList = record.isExternal ? (externalRemarks[record.id] || []) : (xrayRemarks[record.id] || []);
                                    const latestEntry = historyList[0];
                                    const remarkVal = editingRemarks[record.id] !== undefined ? editingRemarks[record.id] : (latestEntry?.remarks || "");

                                    return (
                                        <div>
                                            {latestEntry && (
                                                <div style={{ fontSize: '10px', color: '#8c8c8c', marginBottom: '2px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span>By: {latestEntry.created_by} ({moment(latestEntry.created_at).format("DD-MM-YYYY hh:mm A")})</span>
                                                    {historyList.length > 1 && (
                                                        <Popover
                                                            content={
                                                                <div style={{ maxHeight: '200px', overflowY: 'auto', width: '450px' }}>
                                                                    {historyList.map((h, i) => (
                                                                        <div key={i} style={{ borderBottom: '1px solid #f0f0f0', padding: '5px 0' }}>
                                                                            <div style={{ fontWeight: 'bold', fontSize: '11px' }}>{h.created_by || "Doctor"} <span style={{ fontWeight: 'normal', color: '#999', fontSize: '10px' }}>({moment(h.created_at).format("DD-MM-YYYY hh:mm A")})</span></div>
                                                                            <div style={{ fontSize: '12px', whiteSpace: 'pre-wrap' }}>{h.remarks}</div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            }
                                                            title="Remarks History"
                                                            trigger="click"
                                                        >
                                                            <a style={{ fontSize: '10px', marginLeft: '5px' }}>History ({historyList.length})</a>
                                                        </Popover>
                                                    )}
                                                </div>
                                            )}
                                            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                                <TextArea
                                                    placeholder="Notes..."
                                                    value={remarkVal}
                                                    onChange={(e) => {
                                                        setEditingRemarks({
                                                            ...editingRemarks,
                                                            [record.id]: e.target.value
                                                        });
                                                    }}
                                                    autoSize={{ minRows: 1, maxRows: 6 }}
                                                    style={{ width: '180px', resize: 'none' }}
                                                />
                                                <Button
                                                    type="text"
                                                    size="small"
                                                    icon={<AudioOutlined style={{ color: listeningField === `xray_remark_${record.id}` ? "#ff4d4f" : "#1890ff" }} />}
                                                    onClick={() => handleListen(`xray_remark_${record.id}`, (transcript) => {
                                                        const curVal = remarkVal || "";
                                                        setEditingRemarks({
                                                            ...editingRemarks,
                                                            [record.id]: curVal ? `${curVal.trim()} ${transcript.trim()}` : transcript.trim()
                                                        });
                                                    })}
                                                    title="Voice Dictation"
                                                />
                                                <Button
                                                    type="primary"
                                                    size="small"
                                                    style={{ backgroundColor: '#722ed1', borderColor: '#722ed1' }}
                                                    onClick={() => {
                                                        handleSaveRemark(record.id, record.isExternal ? 'external' : 'xray', remarkVal);
                                                    }}
                                                >
                                                    Save
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                }}
                            />
                        </AntTable>
                    );
                })()}
            </Modal>

            {/* Detailed Parameter Report View Modal */}
            <Modal
                title={`Report Details - ${activeReportId || ""}`}
                open={reportDetailsModalOpen}
                onCancel={() => {
                    setReportDetailsModalOpen(false);
                    setActiveReportId(null);
                }}
                footer={null}
                width={800}
            >
                {activeReportId ? (
                    activeReportType === 'lab' ? (
                        <LabDetailsTable reportId={activeReportId} />
                    ) : (
                        <ScanDetailsTable reportId={activeReportId} />
                    )
                ) : (
                    <div style={{ textAlign: 'center', padding: '20px' }}>No Report Selected</div>
                )}
            </Modal>

            {/* Scan Reports Modal */}
            <Modal
                title="Scan Test Report"
                open={scanReportsModal}
                onCancel={() => setScanReportsModal(false)}
                footer={null}
                width={1000}
            >
                {/* <div style={{ marginBottom: "20px", background: "#f5f5f5", padding: "15px", borderRadius: "6px" }}>
                    <h5 style={{ fontWeight: "bold", marginBottom: "10px", color: "#52c41a" }}>Upload Outside Scan Report</h5>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} sm={8} md={9}>
                            <Form.Item label="Report Description" style={{ marginBottom: 0 }}>
                                <Input
                                    placeholder="Enter description for this report"
                                    value={scanUploadDescription}
                                    onChange={(e) => setScanUploadDescription(e.target.value)}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={8} md={9}>
                            <Form.Item label="Report Remarks" style={{ marginBottom: 0 }}>
                                <Input
                                    placeholder="Enter remarks for this report"
                                    value={scanUploadRemarks}
                                    onChange={(e) => setScanUploadRemarks(e.target.value)}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={8} md={6} style={{ display: "flex", alignItems: "flex-end" }}>
                            <input
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                        handleOutsideReportUpload(file, 'scan', scanUploadDescription, scanUploadRemarks, setScanUploadRemarks, setScanUploadDescription);
                                    }
                                }}
                                style={{ display: "none" }}
                                id="modal-scan-report-upload-input"
                            />
                            <label htmlFor="modal-scan-report-upload-input" style={{ width: "100%", marginBottom: 0 }}>
                                <Button
                                    type="primary"
                                    icon={<UploadOutlined />}
                                    onClick={() => document.getElementById("modal-scan-report-upload-input").click()}
                                    style={{ background: "#52c41a", borderColor: "#52c41a", width: "100%" }}
                                    loading={loading}
                                >
                                    Upload Scan Report
                                </Button>
                            </label>
                        </Col>
                    </Row>
                    <span style={{ display: "block", marginTop: "8px", color: "#8c8c8c", fontSize: "12px" }}>
                        * Supports PDF, Images, Word (Max 20MB). Enter description and remarks first, then select the file to upload.
                    </span>
                </div> */}

                {(() => {
                    const combinedScanReports = [
                        ...scanReportsList.map(item => ({
                            key: `internal_${item.scan_id}`,
                            id: item.scan_id,
                            scanReportId: item.scan_report_id,
                            date: item.order_date || "",
                            particulars: item.test_name || "Scan Report",
                            isExternal: false,
                            remarksKey: item.scan_id,
                            scanReport: item.scan_report,
                            rawItem: item
                        })),
                        ...externalReports.filter(r => r.document_type === 'scan').map(r => ({
                            key: `external_${r.id}`,
                            id: r.id,
                            date: r.uploadedAt || "",
                            particulars: r.name || "External Scan",
                            isExternal: true,
                            remarksKey: r.id,
                            url: r.url,
                            remarks: r.remarks,
                            rawItem: r
                        }))
                    ].sort(sortReportsByDate);

                    return (
                        <AntTable
                            dataSource={combinedScanReports}
                            rowKey="key"
                            pagination={{ pageSize: 10 }}
                            expandable={{
                                expandedRowRender: (record) => {
                                    if (record.isExternal) return null;
                                    return (
                                        <div style={{ margin: "10px 0", padding: "10px", background: "#f9f9f9", borderRadius: "4px", border: "1px solid #e8e8e8" }}>
                                            <h5 style={{ fontWeight: "bold", marginBottom: "8px", color: "#1890ff" }}>Report Details for {record.particulars}</h5>
                                            <ScanDetailsTable reportId={record.scanReportId} />
                                        </div>
                                    );
                                },
                                rowExpandable: (record) => !record.isExternal && record.scanReport === 'Y',
                            }}
                        >
                            <AntTable.Column
                                title="DATE"
                                render={(_, record) => {
                                    const parsedDate = record.date;
                                    if (!parsedDate) return "-";
                                    let m = moment(parsedDate, [
                                        "DD-MM-YYYY HH:mm:ss",
                                        "DD-MM-YYYY hh:mm A",
                                        "YYYY-MM-DD HH:mm:ss",
                                        "DD-MM-YYYY",
                                        "YYYY-MM-DD",
                                        "YYYY-MM-DDTHH:mm:ss.sssZ"
                                    ]);
                                    return m.isValid() ? m.format("DD-MM-YYYY") : parsedDate;
                                }}
                                width={120}
                            />
                            <AntTable.Column
                                title="Particulars"
                                render={(_, record) => {
                                    return record.particulars;
                                }}
                            />
                            <AntTable.Column
                                title="Action"
                                width={180}
                                render={(_, record) => {
                                    if (record.isExternal) {
                                        return (
                                            <div style={{ display: "flex", gap: "5px" }}>
                                                <Button
                                                    type="primary"
                                                    size="small"
                                                    style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                                                    onClick={() => window.open(`${NODE_BASE_URL}${record.url}`, "_blank")}
                                                >
                                                    View
                                                </Button>
                                                <Button
                                                    type="link"
                                                    danger
                                                    size="small"
                                                    icon={<DeleteOutlined />}
                                                    onClick={() => {
                                                        Swal.fire({
                                                            title: "Delete Report",
                                                            text: "Are you sure you want to delete this report?",
                                                            icon: "warning",
                                                            showCancelButton: true,
                                                            confirmButtonColor: "#d33",
                                                            cancelButtonColor: "#3085d6",
                                                            confirmButtonText: "Yes, Delete",
                                                            cancelButtonText: "No"
                                                        }).then(async (result) => {
                                                            if (result.isConfirmed) {
                                                                try {
                                                                    setLoading(true);
                                                                    await axios.delete(`${NODE_BASE_URL}/doctor/delete_report/${record.id}`);
                                                                    setExternalReports(prev => prev.filter(r => r.id !== record.id));
                                                                    message.success("Report deleted successfully!");
                                                                } catch (err) {
                                                                    console.error(err);
                                                                    message.error("Failed to delete report");
                                                                } finally {
                                                                    setLoading(false);
                                                                }
                                                            }
                                                        });
                                                    }}
                                                >
                                                    Remove
                                                </Button>
                                            </div>
                                        );
                                    }

                                    if (record.scanReport !== 'Y' || !record.scanReportId) {
                                        return <span style={{ color: '#faad14', fontWeight: 'bold' }}>Pending</span>;
                                    }

                                    return (
                                        <div style={{ display: 'flex', gap: '5px' }}>
                                            <Button
                                                type="primary"
                                                size="small"
                                                style={{ backgroundColor: '#20c997', borderColor: '#20c997' }}
                                                onClick={() => {
                                                    window.open(`${PUBLIC_URL}/total_scan_print/${record.scanReportId}`, '_blank');
                                                }}
                                            >
                                                View
                                            </Button>
                                        </div>
                                    );
                                }}
                            />
                            <AntTable.Column
                                title="Doctors Notes"
                                render={(_, record) => {
                                    const historyList = record.isExternal ? (externalRemarks[record.id] || []) : (scanRemarks[record.id] || []);
                                    const latestEntry = historyList[0];
                                    const remarkVal = editingRemarks[record.id] !== undefined ? editingRemarks[record.id] : (latestEntry?.remarks || "");

                                    return (
                                        <div>
                                            {latestEntry && (
                                                <div style={{ fontSize: '10px', color: '#8c8c8c', marginBottom: '2px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span>By: {latestEntry.created_by} ({moment(latestEntry.created_at).format("DD-MM-YYYY hh:mm A")})</span>
                                                    {historyList.length > 1 && (
                                                        <Popover
                                                            content={
                                                                <div style={{ maxHeight: '200px', overflowY: 'auto', width: '450px' }}>
                                                                    {historyList.map((h, i) => (
                                                                        <div key={i} style={{ borderBottom: '1px solid #f0f0f0', padding: '5px 0' }}>
                                                                            <div style={{ fontWeight: 'bold', fontSize: '11px' }}>{h.created_by || "Doctor"} <span style={{ fontWeight: 'normal', color: '#999', fontSize: '10px' }}>({moment(h.created_at).format("DD-MM-YYYY hh:mm A")})</span></div>
                                                                            <div style={{ fontSize: '12px', whiteSpace: 'pre-wrap' }}>{h.remarks}</div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            }
                                                            title="Remarks History"
                                                            trigger="click"
                                                        >
                                                            <a style={{ fontSize: '10px', marginLeft: '5px' }}>History ({historyList.length})</a>
                                                        </Popover>
                                                    )}
                                                </div>
                                            )}
                                            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                                <TextArea
                                                    placeholder="Notes..."
                                                    value={remarkVal}
                                                    onChange={(e) => {
                                                        setEditingRemarks({
                                                            ...editingRemarks,
                                                            [record.id]: e.target.value
                                                        });
                                                    }}
                                                    autoSize={{ minRows: 1, maxRows: 6 }}
                                                    style={{ width: '180px', resize: 'none' }}
                                                />
                                                <Button
                                                    type="text"
                                                    size="small"
                                                    icon={<AudioOutlined style={{ color: listeningField === `scan_remark_${record.id}` ? "#ff4d4f" : "#1890ff" }} />}
                                                    onClick={() => handleListen(`scan_remark_${record.id}`, (transcript) => {
                                                        const curVal = remarkVal || "";
                                                        setEditingRemarks({
                                                            ...editingRemarks,
                                                            [record.id]: curVal ? `${curVal.trim()} ${transcript.trim()}` : transcript.trim()
                                                        });
                                                    })}
                                                    title="Voice Dictation"
                                                />
                                                <Button
                                                    type="primary"
                                                    size="small"
                                                    style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                                                    onClick={() => {
                                                        handleSaveRemark(record.id, record.isExternal ? 'external' : 'scan', remarkVal);
                                                    }}
                                                >
                                                    Save
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                }}
                            />
                        </AntTable>
                    );
                })()}
            </Modal>

            {/* Xray Notes Modal */}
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

            {/* Uploaded Files Modal */}
            <Modal
                title="Uploaded Files & Documents"
                open={uploadedFilesModalOpen}
                onCancel={() => setUploadedFilesModalOpen(false)}
                footer={null}
                width={1100}
            >
                <div style={{ marginBottom: "20px" }}>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} sm={6} md={6}>
                            <Form.Item label="File Description" style={{ marginBottom: 0 }}>
                                <Input
                                    placeholder="Enter description (e.g. doctors report)"
                                    value={uploadDescription}
                                    onChange={(e) => setUploadDescription(e.target.value)}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={6} md={6}>
                            <Form.Item label="File Remarks" style={{ marginBottom: 0 }}>
                                <Input
                                    placeholder="Enter remarks"
                                    value={uploadRemarks}
                                    onChange={(e) => setUploadRemarks(e.target.value)}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={6} md={6}>
                            <Form.Item label="Category" style={{ marginBottom: 0 }}>
                                <Select
                                    value={uploadCategory}
                                    onChange={(value) => setUploadCategory(value)}
                                    style={{ width: "100%" }}
                                >
                                    <Select.Option value="general">General</Select.Option>
                                    <Select.Option value="lab">Lab Report</Select.Option>
                                    <Select.Option value="xray">X-Ray Report</Select.Option>
                                    <Select.Option value="scan">Scan Report</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={6} md={6} style={{ display: "flex", alignItems: "flex-end" }}>
                            <input
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                                onChange={handleReportUpload}
                                style={{ display: "none" }}
                                id="modal-external-report-upload-input"
                            />
                            <label htmlFor="modal-external-report-upload-input" style={{ width: "100%", marginBottom: 0 }}>
                                <Button
                                    type="primary"
                                    icon={<UploadOutlined />}
                                    onClick={() => document.getElementById("modal-external-report-upload-input").click()}
                                    style={{ background: "#1890ff", borderColor: "#1890ff", width: "100%" }}
                                    loading={loading}
                                >
                                    Upload New Report
                                </Button>
                            </label>
                        </Col>
                    </Row>
                    <span style={{ display: "block", marginTop: "8px", color: "#8c8c8c", fontSize: "12px" }}>
                        * Supports PDF, Images, Word (Max 20MB). Enter description, remarks & select category first, then select the file.
                    </span>
                </div>

                {externalReports.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "30px", color: "#8c8c8c", border: "1px dashed #d9d9d9", borderRadius: "8px" }}>
                        No files uploaded for this patient yet.
                    </div>
                ) : (
                    <AntTable
                        dataSource={externalReports}
                        rowKey={(record, idx) => record.id || idx}
                        pagination={false}
                    >
                        <AntTable.Column
                            title="Preview"
                            width={100}
                            render={(_, record) => {
                                const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(record.url);
                                if (isImage) {
                                    return (
                                        <img
                                            src={`${NODE_BASE_URL}${record.url}`}
                                            alt="Preview"
                                            style={{ width: "55px", height: "55px", objectFit: "cover", borderRadius: "4px", border: "1px solid #d9d9d9", cursor: "pointer" }}
                                            onClick={() => window.open(`${NODE_BASE_URL}${record.url}`, "_blank")}
                                        />
                                    );
                                }
                                return (
                                    <div
                                        style={{ fontSize: "24px", cursor: "pointer", display: "flex", justifyContent: "center" }}
                                        onClick={() => window.open(`${NODE_BASE_URL}${record.url}`, "_blank")}
                                    >
                                        📄
                                    </div>
                                );
                            }}
                        />
                        <AntTable.Column
                            title="File Description"
                            render={(_, record) => (
                                <a
                                    href={`${NODE_BASE_URL}${record.url}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: "#1890ff", textDecoration: "none", fontWeight: "500" }}
                                >
                                    {record.name}
                                </a>
                            )}
                        />
                        <AntTable.Column
                            title="Category"
                            dataIndex="document_type"
                            render={(type) => {
                                const colors = { lab: 'blue', xray: 'purple', scan: 'green', general: 'orange' };
                                const color = colors[type] || 'orange';
                                return (
                                    <Tag color={color}>
                                        {(type || 'general').toUpperCase()}
                                    </Tag>
                                );
                            }}
                        />
                        <AntTable.Column
                            title="Remarks"
                            render={(_, record) => {
                                const historyList = externalRemarks[record.id] || [];
                                const latestEntry = historyList[0];
                                const remarkVal = editingRemarks[record.id] !== undefined ? editingRemarks[record.id] : (latestEntry?.remarks || record.remarks || "");

                                return (
                                    <div style={{ minWidth: '220px' }}>
                                        {latestEntry && (
                                            <div style={{ fontSize: '10px', color: '#8c8c8c', marginBottom: '2px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span>By: {latestEntry.created_by} ({moment(latestEntry.created_at).format("DD-MM-YYYY hh:mm A")})</span>
                                                {historyList.length > 1 && (
                                                    <Popover
                                                        content={
                                                            <div style={{ maxHeight: '200px', overflowY: 'auto', width: '450px' }}>
                                                                {historyList.map((h, i) => (
                                                                    <div key={i} style={{ borderBottom: '1px solid #f0f0f0', padding: '5px 0' }}>
                                                                        <div style={{ fontWeight: 'bold', fontSize: '11px' }}>{h.created_by || "Doctor"} <span style={{ fontWeight: 'normal', color: '#999', fontSize: '10px' }}>({moment(h.created_at).format("DD-MM-YYYY hh:mm A")})</span></div>
                                                                        <div style={{ fontSize: '12px', whiteSpace: 'pre-wrap' }}>{h.remarks}</div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        }
                                                        title="Remarks History"
                                                        trigger="click"
                                                    >
                                                        <a style={{ fontSize: '10px', marginLeft: '5px' }}>History ({historyList.length})</a>
                                                    </Popover>
                                                )}
                                            </div>
                                        )}
                                        <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                            <TextArea
                                                placeholder="Remarks..."
                                                value={remarkVal}
                                                onChange={(e) => {
                                                    setEditingRemarks({
                                                        ...editingRemarks,
                                                        [record.id]: e.target.value
                                                    });
                                                }}
                                                autoSize={{ minRows: 1, maxRows: 6 }}
                                                style={{ width: '180px', resize: 'none' }}
                                            />
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<AudioOutlined style={{ color: listeningField === `external_remark_${record.id}` ? "#ff4d4f" : "#1890ff" }} />}
                                                onClick={() => handleListen(`external_remark_${record.id}`, (transcript) => {
                                                    const curVal = remarkVal || "";
                                                    setEditingRemarks({
                                                        ...editingRemarks,
                                                        [record.id]: curVal ? `${curVal.trim()} ${transcript.trim()}` : transcript.trim()
                                                    });
                                                })}
                                                title="Voice Dictation"
                                            />
                                            <Button
                                                type="primary"
                                                size="small"
                                                style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                                                onClick={() => {
                                                    handleSaveRemark(record.id, 'external', remarkVal);
                                                }}
                                            >
                                                Save
                                            </Button>
                                        </div>
                                    </div>
                                );
                            }}
                        />
                        <AntTable.Column title="Uploaded At" dataIndex="uploadedAt" />
                        <AntTable.Column
                            title="Action"
                            align="center"
                            width={120}
                            render={(_, record, idx) => (
                                <Button
                                    type="link"
                                    danger
                                    icon={<DeleteOutlined />}
                                    onClick={() => {
                                        Swal.fire({
                                            title: "Delete Report",
                                            text: "Are you sure you want to delete this report?",
                                            icon: "warning",
                                            showCancelButton: true,
                                            confirmButtonColor: "#d33",
                                            cancelButtonColor: "#3085d6",
                                            confirmButtonText: "Yes, Delete",
                                            cancelButtonText: "No"
                                        }).then(async (result) => {
                                            if (result.isConfirmed) {
                                                const reportToDelete = record;
                                                if (reportToDelete.id) {
                                                    try {
                                                        setLoading(true);
                                                        await axios.delete(`${NODE_BASE_URL}/doctor/delete_report/${reportToDelete.id}`);
                                                        setExternalReports(prev => prev.filter((_, i) => i !== idx));
                                                        message.success("Report deleted successfully!");
                                                    } catch (err) {
                                                        console.error(err);
                                                        message.error("Failed to delete report from database");
                                                    } finally {
                                                        setLoading(false);
                                                    }
                                                } else {
                                                    setExternalReports(prev => prev.filter((_, i) => i !== idx));
                                                    message.success("Report reference removed.");
                                                }
                                            }
                                        });
                                    }}
                                >
                                    Remove
                                </Button>
                            )}
                        />
                    </AntTable>
                )}
            </Modal>
        </div>
    );
};

export default DoctorPrescriptionEntry;
