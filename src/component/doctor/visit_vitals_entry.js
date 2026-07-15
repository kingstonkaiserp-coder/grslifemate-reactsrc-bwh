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
    Table as AntTable,
    Modal,
    Tag,
} from "antd";
import axios from "axios";
import moment from "moment";
import { NODE_BASE_URL } from "../../App";
import { useNavigate, useParams } from "react-router-dom";
import {
    SaveOutlined,
    ReloadOutlined,
    ArrowLeftOutlined,
    DashboardOutlined,
    UploadOutlined,
    DeleteOutlined,
    FolderOpenOutlined,
} from "@ant-design/icons";
import Swal from "sweetalert2";

const { Option } = Select;

// Colors matching DoctorPrescriptionEntry / PatientEntry cards
const COLORS = {
    visit: "#00838F",
    vitals: "#0D6E8A",
    logs: "#13c2c2",
};

// Custom SectionCard component
const SectionCard = ({ title, color, icon, children, extra }) => {
    return (
        <div style={{
            background: "#FFFFFF",
            borderRadius: "14px",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.02)",
            marginBottom: "24px",
            overflow: "visible",
            border: "1px solid #e8e8e8",
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
        }}
        className="hover-card"
        >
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

// BMI Badge helper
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

const VisitVitalsEntry = () => {
    const navigate = useNavigate();
    const { patient_id, visit_id } = useParams();
    const [form] = Form.useForm();

    const [loading, setLoading] = useState(false);
    const [patientInfo, setPatientInfo] = useState(null);
    const [existingPrescription, setExistingPrescription] = useState(null);
    const [vitalsList, setVitalsList] = useState([]);
    const [externalReports, setExternalReports] = useState([]);
    const [uploadRemarks, setUploadRemarks] = useState("");
    const [uploadDescription, setUploadDescription] = useState("");
    const [uploadCategory, setUploadCategory] = useState("general");
    
    // Dropdowns
    const [referringDoctors, setReferringDoctors] = useState([]);
    const [department, setDepartment] = useState([]);
    const [patientCategory, setPatientCategory] = useState([]);

    const doctorId = localStorage.getItem("emp_id");
    const doctorName = localStorage.getItem("name");

    // Watch Vitals for BMI and Highlights
    const weightVal = Form.useWatch("weight", form);
    const heightVal = Form.useWatch("height", form);
    
    const bpSystolicVal = Form.useWatch("bp_systolic", form);
    const bpDiastolicVal = Form.useWatch("bp_diastolic", form);
    const pulseVal = Form.useWatch("pulse", form);
    const spo2Val = Form.useWatch("spo2", form);
    const tempVal = Form.useWatch("temperature", form);
    const grbsVal = Form.useWatch("grbs", form);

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

    // Auto BMI Calculation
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

    // Fetch patient vitals logs
    const fetchVitalsList = async () => {
        try {
            const res = await axios.get(`${NODE_BASE_URL}/doctor/patient_vitals/${patient_id}`);
            if (res.data.success) {
                const vitals = res.data.vitals || [];
                setVitalsList(vitals);

                // Auto-fill form fields with the last vital entry if form is empty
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

    // Load Patient Profile
    const fetchPatientInfo = async () => {
        try {
            setLoading(true);
            const res = await axios.get(
                `${NODE_BASE_URL}/doctor/patient_info/${patient_id}/${visit_id}`
            );
            setPatientInfo(res.data.patient);

            if (res.data.masterData) {
                setReferringDoctors(res.data.masterData.referringDoctors || []);
            }
            setDepartment(res.data.department);
            setPatientCategory(res.data.patient_cat);

            fetchVitalsList();
            setExternalReports(res.data.external_reports || (res.data.prescription?.external_reports) || []);

            if (res.data.prescription) {
                const prescription = res.data.prescription;
                setExistingPrescription(prescription);

                const pCat = res.data.patient?.patient_category;
                const parsedCategory = pCat ? String(pCat) : undefined;

                form.setFieldsValue({
                    visit_time: prescription.visit_time || (res.data.patient?.visit_date ? moment(res.data.patient.visit_date).format("HH:mm") : moment().format("HH:mm")),
                    visit_type: prescription.visit_type ? String(prescription.visit_type) : parsedCategory,
                    department: prescription.department || res.data.patient?.department,
                    reg_no: prescription.reg_no || res.data.patient?.patient_id,
                    referring_doctor: prescription.referring_doctor || res.data.patient?.cosulting_doctor,
                    bp_systolic: prescription.bp_systolic,
                    bp_diastolic: prescription.bp_diastolic,
                    pulse: prescription.pulse,
                    temperature: prescription.temperature,
                    weight: prescription.weight,
                    height: prescription.height,
                    bmi: prescription.bmi,
                    grbs: prescription.grbs,
                    spo2: prescription.spo2,
                });
            } else {
                const pCat = res.data.patient?.patient_category;
                const parsedCategory = pCat ? String(pCat) : undefined;

                form.setFieldsValue({
                    visit_time: res.data.patient?.visit_date ? moment(res.data.patient.visit_date).format("HH:mm") : moment().format("HH:mm"),
                    visit_type: parsedCategory,
                    department: res.data.patient?.department,
                    reg_no: res.data.patient?.patient_id,
                    referring_doctor: res.data.patient?.cosulting_doctor || "",
                });
            }
        } catch (error) {
            message.error("Failed to load patient information");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatientInfo();
    }, [patient_id, visit_id]);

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
                e.target.value = null;
            }
        };
        reader.readAsDataURL(file);
    };

    // Save vitals individually to doctor_vital_entrys
    const handleSaveVitalEntry = async () => {
        try {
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

    // Save/Submit the entire Visit and Vitals form
    const handleSaveVisitVitals = async (values) => {
        try {
            setLoading(true);

            // Default empty prescription setup in case it doesn't exist yet
            const defaultPrescription = {
                symptoms: "",
                hopi: "",
                diagnosis: "",
                medicines: [],
                lab_tests: [],
                diet_advice: "",
                rest_advice: "",
                next_visit_date: null,
                allergies: [],
                allergy_notes: "",
                pmh: "",
                surgical: "",
                family: "",
                immunization: "",
                menstrual: "",
                current_medications: [],
                otc: "",
                smoking: "",
                smoking_packs: "",
                alcohol: "",
                tobacco: "",
                occupation: "",
                general_examination: "",
                respiratory: "",
                cvs: "",
                cns: "",
                pa: "",
                systemic_others: "",
                casuality_notes: "",
                new_medicines: "[]",
                lab_investigations: "[]",
                referral: "",
                external_reports: []
            };

            const prescriptionData = {
                ...defaultPrescription,
                ...(existingPrescription || {}),
                visit_id,
                patient_id,
                doctor_id: doctorId,
                doctor_name: doctorName,

                // Visit details
                visit_time: values.visit_time,
                visit_type: values.visit_type,
                department: values.department,
                reg_no: values.reg_no,
                referring_doctor: values.referring_doctor,

                // Vitals details
                bp: `${values.bp_systolic || ""}/${values.bp_diastolic || ""}`,
                bp_systolic: values.bp_systolic,
                bp_diastolic: values.bp_diastolic,
                pulse: values.pulse,
                temperature: values.temperature,
                weight: values.weight,
                height: values.height,
                bmi: values.bmi,
                spo2: values.spo2,
                grbs: values.grbs,
                external_reports: externalReports,
            };

            await axios.post(
                `${NODE_BASE_URL}/doctor/save_prescription`,
                prescriptionData
            );

            Swal.fire({
                icon: "success",
                title: "Saved Successfully",
                text: "Visit Information and Vitals saved successfully!",
            });
            navigate(-1);
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Failed to save visit and vitals entry",
            });
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleClearForm = () => {
        form.resetFields();
        if (patientInfo) {
            const pCat = patientInfo.patient_category;
            const parsedCategory = pCat ? String(pCat) : undefined;
            form.setFieldsValue({
                visit_time: patientInfo.visit_date ? moment(patientInfo.visit_date).format("HH:mm") : moment().format("HH:mm"),
                visit_type: parsedCategory,
                department: patientInfo.department,
                reg_no: patientInfo.patient_id,
                referring_doctor: patientInfo.cosulting_doctor || "",
            });
        } else {
            form.setFieldsValue({
                visit_time: moment().format("HH:mm"),
            });
        }
        setUploadRemarks("");
        setExternalReports([]);
        message.success("Form vitals cleared");
    };

    return (
        <div className="container" style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
            {/* Header Actions */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ fontWeight: "bold" }}>
                    Back
                </Button>
                <h3 style={{ margin: 0, fontWeight: "800", color: "#1a1a1a", letterSpacing: "0.5px" }}>
                    VISIT & VITALS ENTRY
                </h3>
                <div style={{ display: "flex", gap: "10px" }}>
                    <Button icon={<ReloadOutlined />} onClick={handleClearForm}>
                        Clear Form
                    </Button>
                </div>
            </div>

            {/* Patient Header Banner */}
            <Card
                title={
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <DashboardOutlined style={{ color: "#1890ff" }} />
                        <span>Patient Banner Information</span>
                    </div>
                }
                style={{ marginBottom: "20px", borderRadius: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                styles={{ header: { background: "#fafafa" } }}
            >
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} md={6}>
                        <strong>Patient ID:</strong> {patientInfo?.patient_id || "-"}
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <strong>Name:</strong> {patientInfo?.first_name || ""} {patientInfo?.last_name || ""}
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <strong>Age / Gender:</strong> {patientInfo?.age || "N/A"} / {patientInfo?.gender || "N/A"}
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <strong>Phone:</strong> {patientInfo?.mobile_number || "-"}
                    </Col>
                </Row>
            </Card>

            {/* Main Form */}
            {loading && !patientInfo ? (
                <div style={{ textAlign: "center", padding: "50px" }}><Spin size="large" /></div>
            ) : (
                <Form form={form} layout="vertical" onFinish={handleSaveVisitVitals}>
                    {/* Visit Information Section */}
                    <SectionCard title="Visit Information" color={COLORS.visit} icon="📅">
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Visit Time" name="visit_time">
                                    <Input type="time" disabled style={{ background: "#f5f5f5" }} />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Visit Type" name="visit_type">
                                    <Select placeholder="Select visit type">
                                        {patientCategory?.map((cat) => (
                                            <Option key={cat.id} value={String(cat.id)}>
                                                {cat.category_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Department / Specialty" name="department">
                                    <Select placeholder="Select specialty">
                                        {department?.map((dep) => (
                                            <Option key={dep.dep_id} value={dep.dep_id}>
                                                {dep.dep_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Form.Item label="Referring Doctor" name="referring_doctor">
                                    <Select
                                        placeholder="Select a referring doctor"
                                        allowClear
                                        showSearch
                                        filterOption={(input, option) =>
                                            (option.children || '').toLowerCase().includes(input.toLowerCase())
                                        }
                                        style={{ width: '100%' }}
                                    >
                                        <Option value="">Self / Walk-in</Option>
                                        {referringDoctors.map((doc) => (
                                            <Option key={doc.id} value={doc.name}>
                                                {doc.name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                        </Row>
                    </SectionCard>

                    {/* Vitals Section */}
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
                                <Form.Item label="Blood Pressure (Systolic / Diastolic)" required>
                                    <Row gutter={8}>
                                        <Col span={11}>
                                            <Form.Item name="bp_systolic" noStyle rules={[{ required: true, message: "Systolic is required" }]}>
                                                <Input placeholder="SYS" suffix="mmHg" status={getBPSysStatus()} style={getBPSysStyle()} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={2} style={{ textAlign: "center", lineHeight: "32px", fontWeight: "bold" }}>/</Col>
                                        <Col span={11}>
                                            <Form.Item name="bp_diastolic" noStyle rules={[{ required: true, message: "Diastolic is required" }]}>
                                                <Input placeholder="DIA" suffix="mmHg" status={getBPDiaStatus()} style={getBPDiaStyle()} />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={8}>
                                <Form.Item label="Pulse Rate" name="pulse" rules={[{ required: true, message: "Pulse rate is required" }]}>
                                    <Input placeholder="72" suffix="bpm" status={getPulseStatus()} style={getPulseStyle()} />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={8}>
                                <Form.Item label="SpO₂" name="spo2" rules={[{ required: true, message: "SpO2 is required" }]}>
                                    <Input placeholder="98" suffix="%" status={getSpo2Status()} style={getSpo2Style()} />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={5}>
                                <Form.Item label="Temperature" name="temperature">
                                    <Input placeholder="98.6" suffix="°F" status={getTempStatus()} style={getTempStyle()} />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={5}>
                                <Form.Item label="Weight" name="weight">
                                    <Input placeholder="65" suffix="kg" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={5}>
                                <Form.Item label="Height" name="height">
                                    <Input placeholder="170" suffix="cm" />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={5}>
                                <Form.Item label="BMI" name="bmi">
                                    <Input
                                        readOnly
                                        style={{ background: "#f5f5f5", cursor: "not-allowed" }}
                                        placeholder="Auto BMI"
                                        suffix={getBMIBadge(weightVal && heightVal ? form.getFieldValue("bmi") : "")}
                                    />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={12} md={4}>
                                <Form.Item label="GRBS" name="grbs">
                                    <Input placeholder="165" suffix="mg/dl" status={getGrbsStatus()} style={getGrbsStyle()} />
                                </Form.Item>
                            </Col>
                        </Row>
                        <div style={{ textAlign: "right", marginTop: "10px" }}>
                            <Button type="primary" onClick={handleSaveVitalEntry} loading={loading} style={{ background: "#0D6E8A", borderColor: "#0D6E8A" }}>
                                Log Current Vitals Entry
                            </Button>
                        </div>
                    </SectionCard>

                    {/* External Reports Upload Section */}
                    <SectionCard title="Upload External Reports" color="#5C6BC0" icon="📁">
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
                            <Col xs={24} sm={8} md={6} style={{ display: "flex", alignItems: "flex-end", paddingBottom: "24px" }}>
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
                                * Supports PDF, Images, Word documents up to 20MB. Make sure to type remarks first if you want them saved.
                            </span>
                        </div>

                        {externalReports.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "30px", color: "#8c8c8c", border: "1px dashed #d9d9d9", borderRadius: "8px" }}>
                                No external reports uploaded for this patient yet.
                            </div>
                        ) : (
                            <div style={{ overflowX: "auto" }}>
                                <table className="table table-bordered" style={{ width: "100%", borderCollapse: "collapse" }}>
                                    <thead>
                                        <tr style={{ background: "#f5f5f5" }}>
                                            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Report Name</th>
                                            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Category</th>
                                            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Remarks</th>
                                            <th style={{ padding: "8px", border: "1px solid #ddd", width: "25%" }}>Uploaded At</th>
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

                    {/* Submit Actions */}
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginBottom: "30px" }}>
                        <Button
                            type="primary"
                            htmlType="submit"
                            size="large"
                            icon={<SaveOutlined />}
                            loading={loading}
                            style={{ background: "#52c41a", borderColor: "#52c41a", width: "240px" }}
                        >
                            Save Visit & Vitals
                        </Button>
                    </div>

                    {/* Vitals Entries Logs */}
                    <SectionCard title="Vital Entries Logs" color={COLORS.logs} icon="📋">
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
                                            const abnormal = r.bp_systolic > 140 || r.bp_systolic < 90 || r.bp_diastolic > 90 || r.bp_diastolic < 60;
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
                </Form>
            )}
        </div>
    );
};

export default VisitVitalsEntry;
