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
    const [selectedLabTests, setSelectedLabTests] = useState([]);
    const [focusedInput, setFocusedInput] = useState(null);
    const [referringDoctors, setReferringDoctors] = useState([]);
    const [department, setDepartment] = useState([]);
    const [patientCategory, setPatientCategory] = useState([]);

    const labTestValues = React.useMemo(() => {
        return selectedLabTests.map(test => typeof test === 'string' ? test : (test.test_code || test.id));
    }, [selectedLabTests]);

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
    const [xrayLoading, setXrayLoading] = useState(false);
    const [viewRecordModal, setViewRecordModal] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);

    const doctorId = localStorage.getItem("emp_id");
    const doctorName = localStorage.getItem("name");

    const [listeningField, setListeningField] = useState(null);
    const [recognition, setRecognition] = useState(null);
    const activeFieldRef = React.useRef(null);

    // Notes autocomplete states
    const [mentionTrigger, setMentionTrigger] = useState(null); // '#' or '@' or null
    const [mentionSearch, setMentionSearch] = useState("");
    const [mentionIndex, setMentionIndex] = useState(-1);
    const [mentionSuggestions, setMentionSuggestions] = useState([]);
    const [mentionSelectedIndex, setMentionSelectedIndex] = useState(0);
    const [mentionLoading, setMentionLoading] = useState(false);
    const [notesMedicines, setNotesMedicines] = useState([]);
    const [notesDiagnostics, setNotesDiagnostics] = useState([]);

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

    const getBPSysStatus = () => {
        const val = parseFloat(bpSystolicVal);
        if (!isNaN(val)) {
            if (val <= 90 || val >= 160) return "error";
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
            if (val >= 100) return "error";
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

        const newText = beforeText + insertedName + " " + afterText;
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
                        const newCursorPos = mentionIndex + insertedName.length + 1;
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

    // Load Patient Profile & Prescription
    const fetchPatientInfo = async () => {
        try {
            setLoading(true);
            const res = await axios.get(
                `${NODE_BASE_URL}/doctor/patient_info/${patient_id}/${visit_id}`
            );
            setPatientInfo(res.data.patient);

            // Load Master Lists
            if (res.data.masterData) {
                setMedicineOptions(res.data.masterData.allMedicines || []);
                setLabTests(res.data.masterData.allLabTests || []);
                setReferringDoctors(res.data.masterData.referringDoctors || []);
            }

            setDepartment(res.data.department);
            setPatientCategory(res.data.patient_cat);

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
                        ? moment(prescription.next_visit_date)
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
                    allergy_notes: prescription.allergy_notes,
                    pmh: prescription.pmh,
                    surgical: prescription.surgical,
                    family: prescription.family,
                    immunization: prescription.immunization,
                    menstrual: prescription.menstrual,
                    otc: prescription.otc,
                    smoking: prescription.smoking,
                    smoking_packs: prescription.smoking_packs,
                    alcohol: prescription.alcohol,
                    tobacco: prescription.tobacco,
                    occupation: prescription.occupation,
                    general_examination: prescription.general_examination,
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
                    setSelectedLabTests(prescription.lab_tests);
                }
                if (Array.isArray(prescription.allergies)) {
                    setAllergies(prescription.allergies);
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
            } else {
                setNotesMedicines([]);
                setNotesDiagnostics([]);
                const pCat = res.data.patient?.patient_category;
                const parsedCategory = pCat ? String(pCat) : undefined;

                form.setFieldsValue({
                    visit_time: res.data.patient?.visit_date ? moment(res.data.patient.visit_date).format("HH:mm") : moment().format("HH:mm"),
                    visit_type: parsedCategory,
                    department: res.data.patient?.department,
                    reg_no: res.data.patient?.patient_id,
                    referring_doctor: res.data.patient?.cosulting_doctor || "",
                    referral_select: undefined,
                    referral: "",
                });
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
        const removedMed = medicines[index];
        if (removedMed && removedMed.medicine_name) {
            removeTagFromNotes(removedMed.medicine_name, "#");
        }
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

    const handleLastLabReportClick = async () => {
        try {
            setLoading(true);
            const res = await axios.post(
                `${NODE_BASE_URL}/doctor/lab_test_report`,
                { patient_id }
            );
            const list = res.data.lab_test_report || [];
            if (list.length > 0) {
                const sorted = [...list].sort((a, b) => {
                    const numA = parseInt(a.lab_report_id?.toString().replace(/\D/g, "")) || 0;
                    const numB = parseInt(b.lab_report_id?.toString().replace(/\D/g, "")) || 0;
                    return numB - numA;
                });
                window.open(`${PUBLIC_URL}/total_lab_print/${sorted[0].lab_report_id}`, '_blank');
            } else {
                message.warning("No lab test reports found for this patient");
            }
        } catch (error) {
            message.error("Failed to load lab reports");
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
                handleViewBill(sorted[0].invoice_no, 1);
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
            setXrayList(res.data.xray_list || []);
            setXrayModal(true);
        } catch (error) {
            message.error("Failed to load patient xray list");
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

    const handleViewBill = (invoice_no, type) => {
        setBillData({ invoice_no, type });
        setShowModal(true);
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
        setSelectedLabTests([]);
        setAllergies([]);
        setNotesMedicines([]);
        setNotesDiagnostics([]);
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
                lab_tests: selectedLabTests,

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
                allergies: allergies,
                allergy_notes: values.allergy_notes,
                pmh: values.pmh,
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
                referral: values.referral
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

            const allPrintDiag = [
                ...selectedLabTests,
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
                lab_tests: selectedLabTests,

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
                allergies: allergies,
                allergy_notes: values.allergy_notes,
                pmh: values.pmh,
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
                referral: values.referral
            };

            await axios.post(
                `${NODE_BASE_URL}/doctor/save_prescription`,
                prescriptionData
            );

            const doc = new jsPDF();
            doc.setFontSize(18);
            doc.setFont("helvetica", "bold");
            doc.text("Bishop Walsh Memorial Hospital", 105, 15, { align: "center" });

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text("Thanneerpandal, Thadagam, Coimbatore -641108", 105, 22, { align: "center" });
            doc.text("PH No: 0422-2967607 | walshhospital@gmail.com", 105, 28, { align: "center" });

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
            yPos = checkPageBreak(yPos, 20);
            doc.setFont("helvetica", "bold");
            doc.text("Clinical Findings (Vitals):", 10, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");
            doc.text(`BP: ${values.bp_systolic || ""}/${values.bp_diastolic || ""} mmHg | Pulse: ${values.pulse || "N/A"} bpm | SpO2: ${values.spo2 || "N/A"}% | Temp: ${values.temperature || "N/A"} | Weight: ${values.weight || "N/A"} | Height: ${values.height || "N/A"} | BMI: ${values.bmi || "N/A"}`, 10, yPos);
            yPos += 10;

            // Allergies & Medical History
            const hasAllergies = allergies && allergies.length > 0;
            const hasAllergyNotes = values.allergy_notes && values.allergy_notes.trim() !== "";
            const hasHistory = values.pmh || values.surgical || values.family || values.immunization || values.menstrual;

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
                if (values.pmh) {
                    const pmhLines = doc.splitTextToSize(`PMH: ${values.pmh}`, 175);
                    pmhLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.surgical) {
                    const surgicalLines = doc.splitTextToSize(`Surgical History: ${values.surgical}`, 175);
                    surgicalLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.family) {
                    const familyLines = doc.splitTextToSize(`Family History: ${values.family}`, 175);
                    familyLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.immunization) {
                    const immLines = doc.splitTextToSize(`Immunization: ${values.immunization}`, 175);
                    immLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.menstrual) {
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
            const hasSocial = values.smoking || values.alcohol || values.tobacco || values.occupation;
            if (hasSocial) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Social History:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                let socialParts = [];
                if (values.smoking) {
                    let smokingStr = `Smoking: ${values.smoking}`;
                    if ((values.smoking === "Current" || values.smoking === "Former") && values.smoking_packs) {
                        smokingStr += ` (${values.smoking_packs} pack-years)`;
                    }
                    socialParts.push(smokingStr);
                }
                if (values.alcohol) {
                    socialParts.push(`Alcohol Use: ${values.alcohol}`);
                }
                if (values.tobacco) {
                    socialParts.push(`Tobacco/Substance: ${values.tobacco}`);
                }

                if (socialParts.length > 0) {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(socialParts.join(" | "), 15, yPos);
                    yPos += 5;
                }
                if (values.occupation) {
                    yPos = checkPageBreak(yPos, 5);
                    doc.text(`Occupation: ${values.occupation}`, 15, yPos);
                    yPos += 5;
                }
                yPos += 2;
            }

            // Clinical Examination & History
            if (includeSymptoms && (values.symptoms || values.hopi || values.general_examination)) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Clinical Examination & History:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                if (values.symptoms) {
                    const symptomsText = doc.splitTextToSize(`Symptoms: ${values.symptoms}`, 175);
                    symptomsText.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.hopi) {
                    const hopiText = doc.splitTextToSize(`HOPI: ${values.hopi}`, 175);
                    hopiText.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.general_examination) {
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
            const hasSystemic = values.respiratory || values.cvs || values.cns || values.pa || values.systemic_others;
            if (includeSymptoms && hasSystemic) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Systemic Examination:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");

                if (values.respiratory) {
                    const respLines = doc.splitTextToSize(`Respiratory System: ${values.respiratory}`, 175);
                    respLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.cvs) {
                    const cvsLines = doc.splitTextToSize(`Cardiovascular System: ${values.cvs}`, 175);
                    cvsLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.cns) {
                    const cnsLines = doc.splitTextToSize(`Nervous System (CNS): ${values.cns}`, 175);
                    cnsLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.pa) {
                    const paLines = doc.splitTextToSize(`Per Abdomen (P/A): ${values.pa}`, 175);
                    paLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
                }
                if (values.systemic_others) {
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
            if (values.diagnosis) {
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
            if (values.casuality_notes) {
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

            // Rx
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

            // OTC / Supplements / Herbal (Printed if present)
            if (values.otc) {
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
                yPos = checkPageBreak(yPos, 10);
                doc.setFont("helvetica", "bold");
                doc.text("Diagnostics:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                allPrintDiag.forEach((test) => {
                    yPos = checkPageBreak(yPos, 5);
                    const testName = typeof test === 'string' ? test : (test.test_name || test.name || "Unknown");
                    doc.text(`• ${testName}`, 15, yPos);
                    yPos += 5;
                });
                yPos += 4;
            }

            // Advice
            if (values.diet_advice || values.rest_advice || values.next_visit_date || values.referral) {
                yPos = checkPageBreak(yPos, 15);
                doc.setFont("helvetica", "bold");
                doc.text("Advice & Plan:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                if (values.diet_advice) {
                    const dietText = doc.splitTextToSize(`Advice: ${values.diet_advice}`, 180);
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
                if (values.referral) {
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
        } catch (e) {}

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
        } catch (e) {}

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
            doc.text("Bishop Walsh Memorial Hospital", 105, 15, { align: "center" });

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text("Thanneerpandal, Thadagam, Coimbatore -641108", 105, 22, { align: "center" });
            doc.text("PH No: 0422-2967607 | walshhospital@gmail.com", 105, 28, { align: "center" });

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
            doc.text(`BP: ${rawBp || "N/A"} | Pulse: ${record.pulse || "N/A"} bpm | SpO2: ${rawSpo2} | Temp: ${record.temperature || "N/A"} | Weight: ${record.weight || "N/A"} kg | Height: ${rawHeight} | BMI: ${rawBmi}`, 10, yPos);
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
                    const pmhLines = doc.splitTextToSize(`PMH: ${record.pmh}`, 175);
                    pmhLines.forEach(line => {
                        yPos = checkPageBreak(yPos, 5);
                        doc.text(line, 15, yPos);
                        yPos += 5;
                    });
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
            if (record.casuality_notes) {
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
                yPos = checkPageBreak(yPos, 10);
                doc.setFont("helvetica", "bold");
                doc.text("Diagnostics:", 10, yPos);
                yPos += 6;
                doc.setFont("helvetica", "normal");
                allPrintDiag.forEach((test) => {
                    yPos = checkPageBreak(yPos, 5);
                    const testName = typeof test === 'string' ? test : (test.test_name || test.name || "Unknown");
                    doc.text(`• ${testName}`, 15, yPos);
                    yPos += 5;
                });
                yPos += 4;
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
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Visit Time" name="visit_time">
                                    <Input type="time" className="nav-input" id="visit_time" disabled />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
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
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Referring Doctor" name="referring_doctor">
                                    {/* <Input placeholder="Dr. Name / Self / Walk-in" className="nav-input" id="referring_doctor" /> */}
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

                    <SectionCard title="Vitals" color={COLORS.vitals} icon="🩺">
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={8}>
                                <Form.Item label="Blood Pressure (Systolic / Diastolic)" required>
                                    <Row gutter={8}>
                                        <Col span={11}>
                                            <Form.Item name="bp_systolic" noStyle rules={[{ required: true, message: "Systolic is required" }]}>
                                                <Input placeholder="SYS" suffix="mmHg" className="nav-input" id="bp_systolic" status={getBPSysStatus()} style={getBPSysStyle()} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={2} style={{ textAlign: "center", lineHeight: "32px", fontWeight: "bold" }}>/</Col>
                                        <Col span={11}>
                                            <Form.Item name="bp_diastolic" noStyle rules={[{ required: true, message: "Diastolic is required" }]}>
                                                <Input placeholder="DIA" suffix="mmHg" className="nav-input" id="bp_diastolic" status={getBPDiaStatus()} style={getBPDiaStyle()} />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={8}>
                                <Form.Item label="Pulse Rate" name="pulse" rules={[{ required: true, message: "Pulse rate is required" }]}>
                                    <Input placeholder="72" suffix="bpm" className="nav-input" id="pulse" status={getPulseStatus()} style={getPulseStyle()} />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={8}>
                                <Form.Item label="SpO₂" name="spo2" rules={[{ required: true, message: "SpO2 is required" }]}>
                                    <Input placeholder="98" suffix="%" className="nav-input" id="spo2" status={getSpo2Status()} style={getSpo2Style()} />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Temperature" name="temperature">
                                    <Input placeholder="98.6" suffix="°F" className="nav-input" id="temperature" status={getTempStatus()} style={getTempStyle()} />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Weight" name="weight">
                                    <Input placeholder="65" suffix="kg" className="nav-input" id="weight" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Height" name="height">
                                    <Input placeholder="170" suffix="cm" className="nav-input" id="height" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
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
                        </Row>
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
                                <Form.Item label="General Examination" name="general_examination">
                                    <TextArea rows={3} placeholder="Appearance, pallor, icterus, cyanosis, edema..." className="nav-input" id="general_examination" />
                                </Form.Item>
                            </Col>
                        </Row>
                    </SectionCard>

                    <SectionCard title="Systemic Examination" color={COLORS.systemic} icon="🫁">
                        <Row gutter={[16, 16]}>
                            <Col xs={24} md={12}>
                                <Form.Item label="Chest / Respiratory System" name="respiratory">
                                    <TextArea rows={3} placeholder="Air entry, breath sounds, wheeze..." className="nav-input" id="respiratory" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} md={12}>
                                <Form.Item label="CVS / Cardiac System" name="cvs">
                                    <TextArea rows={3} placeholder="Heart sounds, murmurs, rhythm..." className="nav-input" id="cvs" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} md={12}>
                                <Form.Item label="CNS / Neuro Systems" name="cns">
                                    <TextArea rows={3} placeholder="Reflexes, cranial nerves, conscious level..." className="nav-input" id="cns" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} md={12}>
                                <Form.Item label="P/A (Per Abdomen)" name="pa">
                                    <TextArea rows={3} placeholder="Soft/rigid/tender, organomegaly, guarding..." className="nav-input" id="pa" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item label="Others (Systemic Exam)" name="systemic_others">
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
            label: "3. History & Allergies",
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
                                <Form.Item label="Allergy / Reaction Details" name="allergy_notes">
                                    <TextArea rows={2} placeholder="Describe reactions: rash, anaphylaxis, etc." className="nav-input" id="allergy_notes" />
                                </Form.Item>
                            </Col>
                        </Row>
                    </SectionCard>

                    <SectionCard title="Medical History" color={COLORS.history} icon="📂">
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item label="Past Medical History (PMH)" name="pmh">
                                    <TextArea rows={3} placeholder="Diabetes, Hypertension, Asthma, Prior hospitalisations..." className="nav-input" id="pmh" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                                <Form.Item label="Surgical History" name="surgical">
                                    <TextArea rows={3} placeholder="Previous surgeries, procedures, dates..." className="nav-input" id="surgical" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Form.Item label="Family History" name="family">
                                    <TextArea rows={3} placeholder="Diabetes, Heart disease, Hypertension in family..." className="nav-input" id="family" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                                <Form.Item label="Immunization History" name="immunization">
                                    <TextArea rows={2} placeholder="COVID, Hepatitis B, Tetanus status..." className="nav-input" id="immunization" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Form.Item label="Menstrual / Obstetric History" name="menstrual">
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
                </div>
            )
        },

        {
            key: "4",
            label: "4. Assessment & Plan",
            forceRender: true,
            children: (
                <div style={{ padding: "12px 0" }}>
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
                                                            const oldMedicineName = med.medicine_name;
                                                            if (oldMedicineName && oldMedicineName !== value) {
                                                                removeTagFromNotes(oldMedicineName, "#");
                                                            }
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

                                                            if (value) {
                                                                const currentNotes = form.getFieldValue("casuality_notes") || "";
                                                                const updatedNotes = currentNotes ? `${currentNotes.trim()}\n#${value}` : `#${value}`;
                                                                form.setFieldsValue({ casuality_notes: updatedNotes });
                                                            }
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

                        {/* Moved OTC / Supplements / Herbal field here */}
                        <div style={{ marginTop: "16px" }}>
                            <Form.Item label="OTC / Supplements / Herbal" name="otc">
                                <TextArea rows={2} placeholder="Vitamins, supplements, herbal medicines..." className="nav-input" id="otc" />
                            </Form.Item>
                        </div>
                    </SectionCard>

                    {/* Lab Tests Card */}
                    <SectionCard title="Diagnostics" color={COLORS.visit} icon="🧪">
                        <Select
                            mode="multiple"
                            className="nav-input"
                            style={{ width: "100%" }}
                            placeholder="Select lab tests"
                            value={labTestValues}
                            onChange={(values, options) => {
                                const formattedTests = Array.isArray(options) ? options.map(opt => ({
                                    test_code: opt.value,
                                    test_name: opt.children
                                })) : [];

                                const previousCodes = selectedLabTests.map(t => typeof t === 'string' ? t : (t.test_code || t.id));
                                const newlyAdded = formattedTests.filter(t => !previousCodes.includes(t.test_code));

                                const currentCodes = formattedTests.map(t => t.test_code);
                                const removedTests = selectedLabTests.filter(t => {
                                    const code = typeof t === 'string' ? t : (t.test_code || t.id);
                                    return !currentCodes.includes(code);
                                });

                                removedTests.forEach(t => {
                                    const name = typeof t === 'string' ? t : (t.test_name || t.name);
                                    removeTagFromNotes(name, "@");
                                });

                                if (newlyAdded.length > 0) {
                                    const currentNotes = form.getFieldValue("casuality_notes") || "";
                                    const addedText = newlyAdded.map(t => `@${t.test_name}`).join("\n");
                                    const updatedNotes = currentNotes ? `${currentNotes.trim()}\n${addedText}` : addedText;
                                    form.setFieldsValue({ casuality_notes: updatedNotes });
                                }

                                setSelectedLabTests(formattedTests);
                            }}
                            optionFilterProp="children"
                            showSearch
                            filterOption={(input, option) =>
                                (option.children || '').toLowerCase().includes(input.toLowerCase())
                            }
                        >
                            {labTests.map((test) => (
                                <Option key={test.id} value={test.id}>
                                    {test.name}
                                </Option>
                            ))}
                        </Select>
                    </SectionCard>

                    {/* Advice & Referral Details */}
                    <SectionCard title="Management Plan" color={COLORS.plan} icon="📋">
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <Form.Item label="Advice" name="diet_advice">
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
            `}</style>

            <h3 style={{ textAlign: "center", marginBottom: "15px", color: "#1f1f1fff" }}>
                PRESCRIPTION & PATIENT ENTRY
            </h3>

            {/* Patient Information Card */}
            <Card
                title={<h4 style={{ color: "#b01c01ff", margin: 0 }}>Patient Information</h4>}
                style={{ marginBottom: "15px" }}
            >
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
                    <Button type="primary" onClick={handleLastLabReportClick}>
                        Lab Test Report
                    </Button>
                    <Button type="primary" onClick={handleLastMedicineBillClick}>
                        Medicines Bills List
                    </Button>
                    <Button type="primary" onClick={fetchXrayList}>
                        Xray Report
                    </Button>
                    <Button icon={<ReloadOutlined />} onClick={handleRefreshForm} title="Shortcut: Alt + C">
                        Clear Form (Alt+C)
                    </Button>
                    <Button type="primary" icon={<HistoryOutlined />} onClick={() => { fetchPreviousHistory(); fetchMedicinesBills(); labBillList(); }} title="Shortcut: Alt + H">
                        Previous History (Alt+H)
                    </Button>
                </div>
                <hr style={{ margin: "16px 0", borderColor: "#f0f0f0" }} />
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} md={6}>
                        <strong>Patient ID:</strong> {patientInfo?.patient_id}
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <strong>Name:</strong> {patientInfo?.first_name} {patientInfo?.last_name}
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <strong>Age/Gender:</strong> {patientInfo?.age} / {patientInfo?.gender}
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <strong>Phone:</strong> {patientInfo?.mobile_number}
                    </Col>
                </Row>
            </Card>

            {/* Form & Tabs */}
            <Form form={form} layout="vertical" preserve={true} onFinish={handleSavePrescription}>
                <Tabs activeKey={activeTabKey} onChange={setActiveTabKey} items={tabItems} style={{ background: "#fff", padding: "16px", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }} />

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
                                <strong>Doctor:</strong> {selectedRecord.doctor_name || doctorName}<br />
                                <strong>Date:</strong> {moment(selectedRecord.visit_date).format("DD-MM-YYYY hh:mm A")}<br />
                                <strong>Visit ID:</strong> {selectedRecord.visit_id}
                            </Col>
                        </Row>
                        <hr style={{ marginBottom: '20px' }} />

                        <div style={{ marginBottom: '15px' }}>
                            <strong>Clinical Findings (Vitals):</strong><br />
                            BP: {selectedRecord.bp_systolic ? `${selectedRecord.bp_systolic}/${selectedRecord.bp_diastolic}` : selectedRecord.bp || "N/A"} mmHg | Pulse: {selectedRecord.pulse || "N/A"} bpm | SpO2: {selectedRecord.spo2 ? `${selectedRecord.spo2}%` : "N/A"} | Temp: {selectedRecord.temperature || "N/A"} | Weight: {selectedRecord.weight || "N/A"} kg | Height: {selectedRecord.height ? `${selectedRecord.height} cm` : "N/A"} | BMI: {selectedRecord.bmi || "N/A"}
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
                                        <div><strong>Past Medical History:</strong> {selectedRecord.pmh}</div>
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
                            } catch (e) {}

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
                            } catch (e) {}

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
                                        <ul style={{ paddingLeft: '20px', marginBottom: 0 }}>
                                            {allDiag.map((test, i) => (
                                                <li key={i}>{typeof test === 'string' ? test : (test.test_name || test.name || "Unknown")}</li>
                                            ))}
                                        </ul>
                                    </div>
                                );
                            }
                            return null;
                        })()}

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
                                onClick={() => handleViewBill(record.invoice_no, 1)}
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
        </div>
    );
};

export default DoctorPrescriptionEntry;
