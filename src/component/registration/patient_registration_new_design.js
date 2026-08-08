import React, { useState, useEffect, useCallback } from 'react';
import {
    Form,
    Input,
    Select,
    Button,
    DatePicker,
    Alert,
    Card,
    Divider,
    Row,
    Col,
    InputNumber,
    Spin,
    Tooltip,
    Badge,
    Tag
} from 'antd';
import { Table } from 'react-bootstrap';
import axios from 'axios';
import { NODE_BASE_URL, BASE_URL, PUBLIC_URL } from '../../App';
import { setPageMeta } from '../utils/setPageMeta';
import { useNavigate } from 'react-router-dom';
import { UserOutlined, MailOutlined, PhoneOutlined, LockOutlined, SearchOutlined, SaveOutlined, FileAddOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons';
import Swal from 'sweetalert2';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';

const { Option } = Select;
const { TextArea } = Input;

const PatientRegistration = () => {

    const params = useParams();
    console.log('params', params);

    const navigate = useNavigate();

    const [form] = Form.useForm();
    const [searchForm] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const [patientData, setPatientData] = useState('');
    const [existingPatient, setExistingPatient] = useState(false);
    const [message, setMessage] = useState({ type: '', content: '' });
    const [wards, setWards] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [consultationTypes, setConsultationTypes] = useState([]);
    const [patientCategories, setPatientCategories] = useState([]);
    const [cities, setCities] = useState([]);
    const [states, setStates] = useState([]);
    const [countries, setCountries] = useState([]);
    const [organizations, setOrganizations] = useState([]);
    const [datalist, setDatalist] = useState([]);
    const [submitType, setSubmitType] = useState("");
    const [activeShortcut, setActiveShortcut] = useState(null);
    const [showSideCard, setShowSideCard] = useState(false);

    const [referrals, setReferrals] = useState([]);

    const [advanceBalance, setAdvanceBalance] = useState(0);
    const [overallPending, setOverallPending] = useState(0);

    // Get all focusable inputs
    const getAllInputs = useCallback(() => {
        const inputs = Array.from(
            document.querySelectorAll(
                'input:not([type="hidden"]):not([readonly]), textarea, select, [role="combobox"]'
            )
        ).filter(el => {
            const style = window.getComputedStyle(el);
            return style.display !== 'none' && style.visibility !== 'hidden';
        });
        return inputs;
    }, []);

    // Move focus to next input
    const focusNextInput = useCallback(() => {
        const inputs = getAllInputs();
        const activeElement = document.activeElement;
        const currentIndex = inputs.indexOf(activeElement);

        if (currentIndex !== -1 && currentIndex < inputs.length - 1) {
            inputs[currentIndex + 1].focus();
        } else if (inputs.length > 0) {
            inputs[0].focus();
        }
    }, [getAllInputs]);

    // Move focus to previous input
    const focusPreviousInput = useCallback(() => {
        const inputs = getAllInputs();
        const activeElement = document.activeElement;
        const currentIndex = inputs.indexOf(activeElement);

        if (currentIndex > 0) {
            inputs[currentIndex - 1].focus();
        } else if (inputs.length > 0) {
            inputs[inputs.length - 1].focus();
        }
    }, [getAllInputs]);

    // Keyboard shortcut handler
    const handleKeyDown = useCallback((e) => {
        // Alt+S = Search
        if (e.altKey && e.key === 's') {
            e.preventDefault();
            setActiveShortcut('search');
            setTimeout(() => setActiveShortcut(null), 300);
            searchForm.submit();
        }
        // Alt+B = Save & Generate Visit
        if (e.altKey && e.key === 'b') {
            e.preventDefault();
            setActiveShortcut('bill');
            setTimeout(() => setActiveShortcut(null), 300);
            onSubmitButtonClick("bill");
        }
        // Alt+V = Save Only
        if (e.altKey && e.key === 'v') {
            e.preventDefault();
            setActiveShortcut('save');
            setTimeout(() => setActiveShortcut(null), 300);
            onSubmitButtonClick("save");
        }
        // Alt+R = Reset / New Patient
        if (e.altKey && e.key === 'r') {
            e.preventDefault();
            form.resetFields();
            searchForm.resetFields();
            setExistingPatient(false);
            setPatientData(null);
            setAdvanceBalance(0);
            setOverallPending(0);
        }
        // F2 = Focus search input
        if (e.key === 'F2') {
            e.preventDefault();
            document.getElementById('patient-search-input')?.focus();
        }
        // Ctrl+Right Arrow = Next input
        if (e.ctrlKey && e.key === 'ArrowRight') {
            e.preventDefault();
            focusNextInput();
        }
        // Ctrl+Left Arrow = Previous input
        if (e.ctrlKey && e.key === 'ArrowLeft') {
            e.preventDefault();
            focusPreviousInput();
        }
    }, [searchForm, form, focusNextInput, focusPreviousInput]);

    useEffect(() => {
        setPageMeta("Patient Search");
        Promise.all([fetchInitialData(), fetchInitialDatalist()]);
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    const fetchInitialDatalist = async () => {
        axios.get(`${BASE_URL}/patient_list`)
            .then((response) => {
                console.log(response.data);
                if (response.data.message === 'success') {
                    setDatalist(response.data.data);
                } else {
                    alert('Login failed');
                }
            })
            .catch((error) => {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: error.response.data.message,
                })
            });
    };

    const handleRefreshReferrals = async () => {
        try {
            let res = await axios.get(NODE_BASE_URL + '/registration/get_referrals');
            if (res.data && res.data.referral) {
                setReferrals(res.data.referral);
            } else {
                res = await axios.get(NODE_BASE_URL + '/registration/search_patient');
                if (res.data && res.data.referral) {
                    setReferrals(res.data.referral);
                }
            }
            // Swal.fire({
            //     icon: 'success',
            //     title: 'Refreshed',
            //     text: 'Referral list refreshed successfully!',
            //     timer: 1500,
            //     showConfirmButton: false
            // });
        } catch (error) {
            console.error('Error refreshing referrals:', error);
            try {
                const fallbackRes = await axios.get(NODE_BASE_URL + '/registration/search_patient');
                if (fallbackRes.data && fallbackRes.data.referral) {
                    setReferrals(fallbackRes.data.referral);
                    Swal.fire({
                        icon: 'success',
                        title: 'Refreshed',
                        text: 'Referral list refreshed successfully!',
                        timer: 1500,
                        showConfirmButton: false
                    });
                    return;
                }
            } catch (e) {
                console.error('Fallback refresh failed:', e);
            }
            Swal.fire('Error', 'Failed to refresh referral list', 'error');
        }
    };

    const handleAddReferral = () => {
        window.open(`${PUBLIC_URL}/referral_master`, '_blank');
    };

    // const fetchInitialData = async () => {
    //     setLoading(true);
    //     try {

    //         if (params.patient_id != null && params.patient_id != undefined && params.patient_id != '') {

    //             const response = await axios.post(NODE_BASE_URL + '/registration/search_patient_update/search_patient_update', { search_patient: params.patient_id });
    //             setExistingPatient(true);
    //             setPatientData(response.data.pat_id);
    //         } else {
    //             const response = await axios.get(NODE_BASE_URL + '/registration/search_patient');
    //         }
    //         console.log('data response', response.data);
    //         setWards(response.data.ward_type);
    //         setDepartments(response.data.department);
    //         setDoctors(response.data.doctor);
    //         setConsultationTypes(response.data.consultation_types);
    //         setPatientCategories(response.data.patient_cat);
    //         setCities(response.data.city);
    //         setStates(response.data.state);
    //         setCountries(response.data.country);
    //         setOrganizations(response.data.org);
    //         setLoading(false);
    //     } catch (error) {
    //         console.error('Error fetching initial data:', error);
    //         Swal.fire('error', error?.data?.data?.message || 'Error fetching initial data', 'error');
    //     }
    // };

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            if (
                params.patient_id != null &&
                params.patient_id != undefined &&
                params.patient_id != ''
            ) {

                const response = await axios.post(
                    NODE_BASE_URL + '/registration/search_patient_update/search_patient_update',
                    { search_patient: params.patient_id }
                );

                const data = response.data;

                if (data.count > 0) {
                    setPatientData(data.pat_id);
                    setExistingPatient(true);
                    setAdvanceBalance(data.adv_payment);
                    setOverallPending(data.pending);

                    const patient = data.search_select?.[0] || {};

                    // SAFE extraction
                    const city = data.city_select?.[0];
                    const state = data.state_select?.[0];
                    const country = data.country_select?.[0];
                    const org = data.org_select?.[0];
                    const dept = data.dep_select?.[0];
                    const consult = data.consultation_selectt?.[0];
                    const cats = data.patient_cat || [];
                    const matchedCat = cats.find(c =>
                        String(c.id) === String(patient.patient_category) ||
                        (c.category_name && c.category_name.toLowerCase().trim() === String(patient.patient_category).toLowerCase().trim())
                    );
                    const patientCategoryVal = matchedCat ? matchedCat.id : (Number(patient.patient_category) || patient.patient_category || 2);

                    form.setFieldsValue({
                        pat_id: data.pat_id,

                        title: patient.title || '',
                        first_name: patient.first_name || '',
                        middle_name: patient.middle_name || '',
                        last_name: patient.last_name || '',

                        mobile: patient.mobile_number || '',
                        alter_mobile: patient.alter_mobile || '',

                        gender: patient.gender || '',

                        dob: patient.dob
                            ? dayjs(patient.dob, 'YYYY-MM-DD')
                            : null,

                        age: parseInt(patient.age_year) || 0,
                        age_month: parseInt(patient.age_month) || 0,
                        age_days: parseInt(patient.age_days) || 0,

                        Address: patient.patient_address || '',
                        area: patient.patient_area || '',

                        // ✅ SAFE ACCESS (IMPORTANT FIX)
                        city: city?.city_id || null,
                        state: state?.state_id || null,
                        country: country?.country_id || null,

                        blood_group: patient.blood_group || '',

                        rate_plan: org?.org_id || null,
                        i_company: patient.insurance_company || '',

                        department: dept?.dep_id || null,
                        c_doctor: patient.cosulting_doctor || undefined,

                        c_type: consult?.consultation_type_id || null,

                        c_fees: 0,
                        reg_fees: '',
                        d_c_fees: '',
                        card_type: '',
                        patient_category: patientCategoryVal,

                        ip_ad_date: null,
                        ward_type: '',
                        rooms_no: ''
                    });

                    setWards(response.data.ward_type);
                    setDepartments(response.data.department);
                    setDoctors(response.data.doctor);
                    setConsultationTypes(response.data.consultation_types);
                    setPatientCategories(response.data.patient_cat);
                    setCities(response.data.city);
                    setStates(response.data.state);
                    setCountries(response.data.country);
                    setOrganizations(response.data.org);
                    if (response.data.referral) {
                        setReferrals(response.data.referral);
                    }

                }

            } else {

                const response = await axios.get(
                    NODE_BASE_URL + '/registration/search_patient'
                );

                console.log('data response', response.data);

                setWards(response.data.ward_type);
                setDepartments(response.data.department);
                setDoctors(response.data.doctor);
                setConsultationTypes(response.data.consultation_types);
                setPatientCategories(response.data.patient_cat);
                setCities(response.data.city);
                setStates(response.data.state);
                setCountries(response.data.country);
                setOrganizations(response.data.org);
                setReferrals(response.data.referral);
            }

        } catch (error) {

            console.error('Error fetching initial data:', error);

            Swal.fire(
                'error',
                error?.response?.data?.message || 'Error fetching initial data',
                'error'
            );

        } finally {

            setLoading(false);

        }
    };

    const handleSearch = async (values) => {
        setSearchLoading(true);

        try {
            const response = await axios.post(
                NODE_BASE_URL + '/registration/search_patient_update/search_patient_update',
                { search_patient: values.search_patient }
            );

            const data = response.data;

            if (data.count > 0) {
                setPatientData(data.pat_id);
                setExistingPatient(true);
                setAdvanceBalance(data.adv_payment);
                setOverallPending(data.pending);

                const patient = data.search_select?.[0] || {};

                // SAFE extraction
                const city = data.city_select?.[0];
                const state = data.state_select?.[0];
                const country = data.country_select?.[0];
                const org = data.org_select?.[0];
                const dept = data.dep_select?.[0];
                const consult = data.consultation_selectt?.[0];
                const cats = data.patient_cat || [];
                const matchedCat = cats.find(c =>
                    String(c.id) === String(patient.patient_category) ||
                    (c.category_name && c.category_name.toLowerCase().trim() === String(patient.patient_category).toLowerCase().trim())
                );
                const patientCategoryVal = matchedCat ? matchedCat.id : (Number(patient.patient_category) || patient.patient_category || 2);

                form.setFieldsValue({
                    pat_id: data.pat_id,

                    title: patient.title || '',
                    first_name: patient.first_name || '',
                    middle_name: patient.middle_name || '',
                    last_name: patient.last_name || '',

                    mobile: patient.mobile_number || '',
                    alter_mobile: patient.alter_mobile || '',

                    gender: patient.gender || '',

                    dob: patient.dob
                        ? dayjs(patient.dob, 'YYYY-MM-DD')
                        : null,

                    age: parseInt(patient.age_year) || 0,
                    age_month: parseInt(patient.age_month) || 0,
                    age_days: parseInt(patient.age_days) || 0,

                    Address: patient.patient_address || '',
                    area: patient.patient_area || '',

                    // ✅ SAFE ACCESS (IMPORTANT FIX)
                    city: city?.city_id || null,
                    state: state?.state_id || null,
                    country: country?.country_id || null,

                    blood_group: patient.blood_group || '',

                    rate_plan: org?.org_id || null,
                    i_company: patient.insurance_company || '',

                    department: dept?.dep_id || null,
                    c_doctor: patient.cosulting_doctor || undefined,

                    c_type: consult?.consultation_type_id || null,

                    c_fees: 0,
                    reg_fees: '',
                    d_c_fees: '',
                    card_type: '',
                    patient_category: patientCategoryVal,

                    ip_ad_date: null,
                    ward_type: '',
                    rooms_no: ''
                });

            } else {
                const isMobileNumber = /^[0-9]{10}$/.test(values.search_patient);

                setExistingPatient(false);
                setPatientData(null);
                setAdvanceBalance(0);
                setOverallPending(0);
                form.resetFields();

                if (isMobileNumber) {
                    form.setFieldsValue({
                        mobile: values.search_patient,
                        alter_mobile: ''
                    });
                }
            }

        } catch (error) {
            console.error('Error searching patient:', error);

            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error?.response?.data?.message || 'Error searching patient'
            });

        } finally {
            setSearchLoading(false);
        }
    };


    const onSubmitButtonClick = (value) => {
        if (value == 'bill') {
            form.setFieldsValue({ bill: value, save: '' });
        } else {
            form.setFieldsValue({ bill: '', save: value });
        }
        form.submit();
    };

    const handleSubmit = async (values) => {
        setLoading(true);
        console.log(values.pat_id);
        try {
            const data = {
                ...values,
                ip_ad_date: values.ip_ad_date
                    ? dayjs(values.ip_ad_date).format('YYYY-MM-DD')
                    : null,
                username: localStorage.getItem('name')
            }
            const endpoint = existingPatient ? '/search_patient_edit_new' : '/store_patient_new';
            const response = await axios.post(BASE_URL + endpoint, data);

            if (response.status == '200' && response.data.status == '1') {

                Swal.fire('success', existingPatient ? 'Patient updated successfully' : 'Patient created successfully', 'success');
                if (response.data.data == 'bill_create') {
                    navigate('/Billing/Bill_items_new/' + response.data.patient_id + '/' + response.data.bill_id + '/' + response.data.visit_id);
                }
                setExistingPatient(false);
                setPatientData(null);
                setAdvanceBalance(0);
                setOverallPending(0);
                form.resetFields();
            } else {
                Swal.fire(
                    'Warning',
                    response.data.message || 'Error submitting form',
                    'warning'
                );
            }

        } catch (error) {
            console.error('Error submitting form:', error);
            Swal.fire('error', error.message || 'Error submitting form', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDoctorFeesChange = (value) => {
        if (value === 'Yes') {

            axios.get(NODE_BASE_URL + '/doctor/fetchDoctorFee').then((response) => {
                // console.log(response.data);
                form.setFieldsValue({ c_fees: response.data.c_fees });
            })

        } else {
            form.setFieldsValue({ c_fees: 0 });
        }
    };

    const handleCardTypeChange = (value) => {
        form.setFieldsValue({ c_fees: 150 });
    };

    const handleTitleChange = (value) => {
        const genderMap = {
            "Mr.": "Male",
            "Mrs.": "Female",
            "Miss.": "Female",
            "Mast.": "Male",
            "Bro.": "Male",
            "Fr.": "Male",
            "Sr.": "Female",
        };
        if (genderMap[value]) {
            form.setFieldsValue({ gender: genderMap[value] });
        }
    };

    const handlePatientCategoryChange = (value) => {
        const isIP = value == '5';
        form.setFieldsValue({
            ip_ad_date: '',
            ward_type: '',
            rooms_no: ''
        });
    };

    const handleWardTypeChange = async (value) => {
        setRooms([]);
        form.setFieldsValue({ rooms_no: '' });
        try {
            const response = await axios.post(BASE_URL + '/get_rooms_no', { ward_type: value });
            setRooms(response.data);
        } catch (error) {
            console.error('Error fetching rooms:', error);
        }
    };

    const calculateAge = (dateDayjs, dateString) => {
        let dob;
        if (dayjs.isDayjs(dateDayjs) && dateDayjs.isValid()) {
            dob = dateDayjs.startOf('day');
        } else if (typeof dateString === 'string' && dateString) {
            dob = dayjs(dateString, 'YYYY-MM-DD').startOf('day');
            if (!dob.isValid()) return;
        } else {
            return;
        }
        const now = dayjs().startOf('day');
        const years = now.diff(dob, 'year');
        const dobPlusYears = dob.add(years, 'year');
        const months = now.diff(dobPlusYears, 'month');
        const dobPlusYearsMonths = dobPlusYears.add(months, 'month');
        const days = now.diff(dobPlusYearsMonths, 'day');
        form.setFieldsValue({ age: years, age_month: months, age_days: days });
    };

    const convertDiffToDate = (field) => {
        const age = form.getFieldValue('age') || 0;
        const age_month = form.getFieldValue('age_month') || 0;
        const age_days = form.getFieldValue('age_days') || 0;
        const dob = dayjs()
            .subtract(age, 'year')
            .subtract(age_month, 'month')
            .subtract(age_days, 'day');
        form.setFieldsValue({ dob });
    };

    if (loading || searchLoading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-main)' }}>
                <div style={{ textAlign: 'center' }}>
                    <Spin size="large" />
                    <p style={{ marginTop: 16, color: 'var(--accent)', fontFamily: 'var(--font-body)', letterSpacing: '0.1em', fontSize: 13 }}>LOADING PATIENT DATA...</p>
                </div>
            </div>
        );
    }

    const css = `
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Space+Mono:wght@400;700&display=swap');

        :root {
            --bg-main: #f0f4f8;
            --bg-card: #ffffff;
            --bg-section: #f7fafc;
            --accent: #0d7ea0;
            --accent-dark: #085f7a;
            --accent-revisit: #c0392b;
            --accent-revisit-light: #fdf2f2;
            --accent-new: #0d7ea0;
            --accent-new-light: #eaf6fa;
            --divider-revisit: #c0392b;
            --divider-new: #0d7ea0;
            --text-primary: #1a2637;
            --text-secondary: #4a6278;
            --text-label-revisit: #000000ff;
            --text-label-new: #000000ff;
            --border: #c7d0d7ff;
            --border-focus: #0d7ea0;
            --shadow-sm: 0 1px 4px rgba(13,126,160,0.07);
            --shadow-md: 0 4px 20px rgba(13,126,160,0.10);
            --shadow-lg: 0 8px 32px rgba(13,126,160,0.13);
            --font-head: 'Space Mono', monospace;
            --font-body: 'DM Sans', sans-serif;
            --radius: 10px;
            --radius-sm: 6px;
        }

        .pr-root {
            font-family: var(--font-body);
            background: var(--bg-main);
            min-height: 100vh;
            padding: 0;
            display: flex;
            flex-direction: column;
        }

        /* ── Top Header Bar ── */
        .pr-header {
            background: linear-gradient(135deg, #0a5068 0%, #0d7ea0 60%, #12a3cc 100%);
            padding: 8px 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            box-shadow: var(--shadow-md);
            position: sticky;
            top: 0;
            z-index: 100;
            flex-shrink: 0;
        }
        .pr-header-title {
            font-family: var(--font-head);
            font-size: 13px;
            color: #ffffff;
            letter-spacing: 0.12em;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .pr-header-pulse {
            width: 7px; height: 7px;
            border-radius: 50%;
            background: #4dffa0;
            animation: pulse 2s infinite;
        }
        @keyframes pulse {
            0%,100% { box-shadow: 0 0 0 0 rgba(77,255,160,0.6); }
            50% { box-shadow: 0 0 0 6px rgba(77,255,160,0); }
        }
        .pr-shortcuts-bar {
            display: flex;
            gap: 10px;
            align-items: center;
        }
        .pr-kbd {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            background: rgba(255,255,255,0.12);
            border: 1px solid rgba(255,255,255,0.22);
            border-radius: 4px;
            padding: 2px 8px;
            font-family: var(--font-head);
            font-size: 10px;
            color: rgba(255,255,255,0.85);
            letter-spacing: 0.05em;
            cursor: default;
            transition: background 0.15s;
        }
        .pr-kbd.active {
            background: rgba(255,255,255,0.30);
        }
        .pr-kbd span.key {
            background: rgba(255,255,255,0.18);
            border-radius: 3px;
            padding: 0px 4px;
            font-size: 10px;
        }

        /* ── Search Panel ── */
        .pr-search-panel {
            background: var(--bg-card);
            border-bottom: 2px solid var(--border);
            padding: 8px 20px;
            box-shadow: var(--shadow-sm);
            flex-shrink: 0;
        }
        .pr-search-inner {
            max-width: 100%;
            margin: 0 auto;
        }

        /* ── Main Content ── */
        .pr-content {
            max-width: 100%;
            margin: 0 auto;
            padding: 8px 1px;
            flex: 1;
            overflow-y: auto;
        }

        /* ── Form Card ── */
        .pr-form-card {
            background: var(--bg-card);
            border-radius: var(--radius);
            box-shadow: var(--shadow-md);
            overflow: hidden;
            margin-bottom: 8px;
        }
        .pr-form-card-header {
            padding: 8px 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .pr-form-card-header.revisit {
            background: linear-gradient(90deg, #c0392b 0%, #e55a4e 100%);
        }
        .pr-form-card-header.new-reg {
            background: linear-gradient(90deg, #085f7a 0%, #0d7ea0 100%);
        }
        .pr-form-card-header h4 {
            font-family: var(--font-head);
            font-size: 11px;
            letter-spacing: 0.12em;
            color: #fff;
            margin: 0;
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .pr-form-card-body {
            padding: 10px 14px;
        }
        .pr-pat-badge {
            background: rgb(209 209 209 / 60%);
            border: 1px solid rgb(255 255 255 / 58%);
            border-radius: 4px;
            padding: 2px 8px;
            font-family: var(--font-head);
            font-size: 9px;
            color: #ffffffff;
            letter-spacing: 0.08em;
        }

        /* ── Section Dividers ── */
        .pr-section-divider {
            margin: 6px 0 4px !important;
        }
        .pr-section-divider.revisit .ant-divider-inner-text {
            font-family: var(--font-head) !important;
            font-size: 9px !important;
            letter-spacing: 0.14em !important;
            color: var(--divider-revisit) !important;
        }
        .pr-section-divider.new-reg .ant-divider-inner-text {
            font-family: var(--font-head) !important;
            font-size: 9px !important;
            letter-spacing: 0.14em !important;
            color: var(--divider-new) !important;
        }

        /* ── Form Labels ── */
        .ant-form-item-label > label {
            font-weight: 700 !important;
            font-size: 13px !important;
        }

        .form_update .ant-form-item-label > label {
            color: var(--text-label-revisit) !important;
            font-family: var(--font-body) !important;
            font-size: 13px !important; /* Increased from 9px */
            font-weight: 700 !important; /* Stronger bold */
            letter-spacing: 0.04em !important;
            text-transform: uppercase !important;
        }

        .form_reg .ant-form-item-label > label {
            color: var(--text-label-new) !important;
            font-family: var(--font-body) !important;
            font-size: 13px !important; /* Increased from 9px */
            font-weight: 700 !important; /* Stronger bold */
            letter-spacing: 0.04em !important;
            text-transform: uppercase !important;
        }
        .ant-form-item {
            margin-bottom: 4px !important;
        }

        /* ── Inputs ── */
        .ant-input, .ant-input-number, .ant-picker, .ant-select-selector {
            border-radius: var(--radius-sm) !important;
            border-color: var(--border) !important;
            font-family: var(--font-body) !important;
            font-size: 14px !important;
            transition: border-color 0.18s, box-shadow 0.18s !important;
            height: 35px !important;
            padding: 4px 8px !important;
        }
        .ant-input:focus, .ant-input-focused,
        .ant-input-number-focused,
        .ant-picker-focused,
        .ant-select-focused .ant-select-selector {
            border-color: var(--border-focus) !important;
            box-shadow: 0 0 0 2px rgba(8, 8, 8, 0.13) !important;
        }
        .ant-input[readonly] {
            background: #f0f7fa !important;
            color: var(--accent) !important;
            font-weight: 600 !important;
        }
        .ant-input-number-input {
            height: 28px !important;
            font-size: 11px !important;
        }
        .ant-picker {
            height: 28px !important;
        }
        .ant-select-selector {
            height: 28px !important;
        }

        /* ── Action Buttons ── */
        // .pr-actions {
        //     display: flex;
        //     justify-content: center;
        //     align-items: center;
        //     gap: 8px;
        //     padding: 8px 12px;
        //     background: var(--bg-section);
        //     border-top: 1px solid var(--border);
        //     position: sticky;
        //     bottom: 0;
        //     z-index: 50;
        //     box-shadow: 0 -4px 12px rgba(13, 126, 160, 0.12);
        //     backdrop-filter: blur(4px);
        //     flex-shrink: 0;
        // }

        .pr-actions {
            display: flex;
            justify-content: flex-start; /* Better for mobile */
            flex-wrap: wrap;
            gap: 10px;
            padding: 12px;
            background: var(--bg-section);
            border-top: 1px solid var(--border);
        }

        // .pr-btn-primary {
        //     height: 32px !important;
        //     padding: 6px 16px !important;
        //     border-radius: var(--radius-sm) !important;
        //     font-family: var(--font-body) !important;
        //     font-weight: 600 !important;
        //     font-size: 11px !important;
        //     letter-spacing: 0.04em !important;
        //     display: inline-flex !important;
        //     align-items: center !important;
        //     white-space: normal !important;
        //     gap: 6px !important;
        //     text-align: left;
        //     transition: transform 0.12s, box-shadow 0.12s !important;
        // }

        .pr-btn-primary {
            height: auto !important; /* Changed from 32px to auto */
            min-height: 32px;
            padding: 6px 16px !important;
            white-space: normal !important; /* Allows text to wrap if needed */
            text-align: left;
        }

        .pr-btn-primary:hover {
            transform: translateY(-1px) !important;
            box-shadow: 0 4px 14px rgba(13,126,160,0.25) !important;
        }
        .pr-btn-primary:active {
            transform: translateY(0) !important;
        }


        /* -- Updated Main Content Layout -- */
        .pr-form-content-wrapper {
            display: flex;
            gap: 15px;
            flex-wrap: wrap; /* Allows sidebar to drop below on small screens */
        }

        .pr-main-form-area {
            flex: 1;
            min-width: 300px;
            overflow: hidden;
        }

        .pr-sidebar-area {
            width: 320px;
            flex-shrink: 0;
            padding: 0 15px;
            border-left: 1px solid var(--border);
            background-color: var(--bg-section);
            transition: all 0.3s ease;
        }

        .pr-btn-kbd {
            font-family: var(--font-head);
            font-size: 8px;
            background: rgba(255,255,255,0.22);
            border: 1px solid rgba(255,255,255,0.35);
            border-radius: 3px;
            padding: 0 3px;
            letter-spacing: 0.04em;
        }
        .pr-btn-kbd-dark {
            font-family: var(--font-head);
            font-size: 8px;
            background: rgba(13,126,160,0.10);
            border: 1px solid rgba(13,126,160,0.25);
            border-radius: 3px;
            padding: 0 3px;
            letter-spacing: 0.04em;
            color: var(--accent);
        }

        /* ── Search button ── */
        .pr-search-btn {
            height: 32px !important;
            padding: 0 16px !important;
            border-radius: var(--radius-sm) !important;
            font-family: var(--font-body) !important;
            font-weight: 600 !important;
            font-size: 11px !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            margin-top: 0 !important;
        }

        /* ── Table ── */
        .pr-table-section {
            background: var(--bg-card);
            border-radius: var(--radius);
            box-shadow: var(--shadow-md);
            overflow: hidden;
            padding: 0;
            margin-bottom: 60px;
        }
        .pr-table-header {
            background: linear-gradient(90deg, #085f7a 0%, #0d7ea0 100%);
            padding: 8px 16px;
        }
        .pr-table-header h5 {
            font-family: var(--font-head);
            font-size: 10px;
            letter-spacing: 0.14em;
            color: #fff;
            margin: 0;
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .pr-table-wrap {
            padding: 0;
            overflow-x: auto;
        }
        .pr-table-wrap table {
            font-family: var(--font-body) !important;
            font-size: 10px !important;
        }
        .pr-table-wrap thead tr th {
            background: #1a3a4a !important;
            color: #e8f4f8 !important;
            font-weight: 600 !important;
            font-size: 9px !important;
            letter-spacing: 0.06em !important;
            border: none !important;
            padding: 6px 10px !important;
            text-transform: uppercase !important;
            white-space: nowrap !important;
        }
        .pr-table-wrap tbody tr:hover td {
            background: #eaf6fa !important;
            transition: background 0.15s;
        }
        .pr-table-wrap tbody tr td {
            color: var(--text-primary) !important;
            padding: 6px 10px !important;
            border-color: #e8f0f5 !important;
            white-space: nowrap;
        }

        /* ── Patient ID chip ── */
        .pr-patient-id {
            font-family: var(--font-head);
            font-size: 12px;
            color: var(--accent);
            background: var(--accent-new-light);
            border: 1px solid rgba(13,126,160,0.2);
            border-radius: 4px;
            padding: 2px 10px;
            letter-spacing: 0.06em;
        }

        /* ── Alert ── */
        .pr-alert { margin: 10px 0; border-radius: var(--radius-sm) !important; }

        /* ── Responsive ── */
        @media (max-width: 992px) {
            .pr-header { padding: 6px 12px; }
            .pr-shortcuts-bar { display: none; }
            .pr-search-panel { padding: 6px 12px; }
            .pr-content { padding: 6px 8px; }
            .pr-form-card-body { padding: 8px 10px; }
            .pr-form-card-header { padding: 6px 12px; }
            .pr-form-card-header h4 { font-size: 10px; }
            // .pr-actions { 
            //     flex-direction: row; 
            //     gap: 6px;
            //     padding: 6px 8px;
            // }
            .pr-actions {
                justify-content: center;
            }
                .pr-side-toggle-btn {
        margin-left: 0 !important; 
        width: 100%;
    }
        .pr-sidebar-area {
        width: 100% !important;
        border-left: none !important;
        border-top: 1px solid var(--border);
        margin-top: 15px;
        padding: 10px 0 !important;
    }
            .pr-btn-primary { 
                width: auto !important; 
                height: 28px !important;
                padding: 0 12px !important;
                font-size: 10px !important;
            }
            .ant-form-item {
                margin-bottom: 3px !important;
            }
            .pr-section-divider {
                margin: 4px 0 3px !important;
            }
            .form_update .ant-form-item-label > label,
            .form_reg .ant-form-item-label > label {
                font-size: 11px !important; /* Slightly smaller for mobile, but still readable */
                font-weight: 700 !important;
            }
            .ant-form-item-label > label {
                font-weight: bold !important;
            }
        }
    `;

    const ShortcutsBar = () => (
        <div className="pr-shortcuts-bar">
            <span className={`pr-kbd ${activeShortcut === 'search' ? 'active' : ''}`}>
                <span className="key">F2</span> Focus Search
            </span>
            <span className={`pr-kbd ${activeShortcut === 'bill' ? 'active' : ''}`}>
                <span className="key">Alt+B</span> Visit
            </span>
            <span className={`pr-kbd ${activeShortcut === 'save' ? 'active' : ''}`}>
                <span className="key">Alt+V</span> Save
            </span>
            <span className={`pr-kbd ${activeShortcut === 'reset' ? 'active' : ''}`}>
                <span className="key">Alt+R</span> Reset
            </span>
            <span className={`pr-kbd`}>
                <span className="key">Ctrl+→</span> Next Input
            </span>
            <span className={`pr-kbd`}>
                <span className="key">Ctrl+←</span> Prev Input
            </span>
        </div>
    );

    const SectionDivider = ({ label, mode }) => (
        <Divider
            orientation="center"
            className={`pr-section-divider ${mode}`}
            style={{ borderColor: mode === 'revisit' ? '#c0392b' : '#0d7ea0' }}
        >
            {label}
        </Divider>
    );

    return (
        <div className="pr-root">
            <style>{css}</style>

            {/* ── Header ── */}
            <div className="pr-header">
                <div className="pr-header-title">
                    <div className="pr-header-pulse" />
                    🏥 OP / IP PATIENT REGISTRATION
                </div>
                <ShortcutsBar />
            </div>

            <div className="pr-content">

                {existingPatient ? (
                    /* ═══════════ REVISIT REGISTRATION ═══════════ */
                    <div className="pr-form-card">
                        <div className="pr-form-card-header revisit">
                            <h4>📑 REVISIT REGISTRATION</h4>
                            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                                <span className="pr-pat-badge" style={{ fontSize: 12, color: "#ffffffff", backgroundColor: "#27ae60", borderColor: "rgba(255,255,255,0.6)" }}>Advance Balance: {advanceBalance}</span>
                                <span className="pr-pat-badge" style={{ fontSize: 12, color: "#ffffffff", backgroundColor: "#cf02f8b7", borderColor: "rgba(255,255,255,0.6)" }}>Overall Pending: {overallPending}</span>
                                <span className="pr-pat-badge" style={{ fontSize: 16, color: "#ffffffff" }}>ID: {patientData}</span>
                            </div>
                        </div>
                        <div className="pr-form-card-body">
                            <div className="pr-search-section" style={{ background: "#f9fbfc", padding: "10px", borderRadius: "var(--radius-sm)", marginBottom: "15px", border: "1px solid var(--border)" }}>
                                <h6 style={{ fontSize: 13, fontWeight: 700, fontFamily: "var(--font-head)", color: "var(--accent)" }}>🔍 SEARCH PATIENT</h6>

                                <div className="pr-search-panel">
                                    <div className="">
                                        {message.content && <Alert className="pr-alert" message={message.content} type={message.type} showIcon style={{ marginBottom: 10 }} />}
                                        <Form form={searchForm} onFinish={handleSearch} layout="vertical">
                                            <Row gutter={[6, 0]} align="bottom">
                                                <Col xs={16} sm={16} md={18} lg={18}>
                                                    <Form.Item name="search_patient" label="Patient ID / Mobile Number" style={{ marginBottom: 0 }}>
                                                        <Input
                                                            id="patient-search-input"
                                                            prefix={<SearchOutlined style={{ color: 'var(--accent)' }} />}
                                                            maxLength={50}
                                                            size="large"
                                                            placeholder="Enter Patient ID or Mobile (F2 to focus)"
                                                            style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border)' }}
                                                            suffix={<span style={{ fontFamily: 'monospace', fontSize: 10, color: '#aaa', background: '#f3f3f3', borderRadius: 3, padding: '1px 6px' }}>F2</span>}
                                                        />
                                                    </Form.Item>
                                                </Col>
                                                <Col xs={8} sm={8} md={6} lg={6}>
                                                    <Form.Item style={{ marginBottom: 0 }}>
                                                        <Button
                                                            type="primary"
                                                            htmlType="submit"
                                                            loading={searchLoading}
                                                            icon={<SearchOutlined />}
                                                            className="pr-search-btn"
                                                            style={{ background: 'var(--accent)', borderColor: 'var(--accent)', width: '100%' }}
                                                        >
                                                            Search <span className="pr-btn-kbd">Alt+S</span>
                                                        </Button>
                                                    </Form.Item>
                                                </Col>
                                            </Row>
                                        </Form>
                                    </div>

                                    <Form form={form} onFinish={handleSubmit} layout="vertical" className="form_update" preserve={true} initialValues={{ patient_category: '2' }}>
                                        <div className="pr-form-content-wrapper">
                                            <div style={{ flex: 1, overflow: "hidden" }}>

                                                <Form.Item name="pat_id" initialValue={patientData} hidden><Input /></Form.Item>

                                                <Row gutter={[4, 0]}>
                                                    <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                                        <Form.Item name="reg_fees" label="Registration Card Fees" rules={[{ required: true }]}>
                                                            <Select><Option value="">SELECT</Option><Option value="Yes">Yes</Option><Option value="No">No</Option></Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                                        <Form.Item name="d_c_fees" label="Doctor Consultation Fees" rules={[{ required: true }]}>
                                                            <Select onChange={handleDoctorFeesChange}><Option value="">SELECT</Option><Option value="Yes">Yes</Option><Option value="No">No</Option></Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                                        <Form.Item noStyle shouldUpdate>
                                                            {({ getFieldValue }) =>
                                                                getFieldValue('d_c_fees') === 'Yes' ? (
                                                                    <Form.Item name="card_type" label="Card Type" rules={[{ required: true }]}>
                                                                        <Select onChange={handleCardTypeChange}>
                                                                            <Option value="new_card">New Consult</Option>
                                                                            <Option value="old_card">Old Consult</Option>
                                                                        </Select>
                                                                    </Form.Item>
                                                                ) : null
                                                            }
                                                        </Form.Item>
                                                    </Col>
                                                </Row>

                                                <SectionDivider label="BASIC INFORMATION" mode="revisit" />

                                                <Row gutter={[4, 0]}>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="title" label="Title" rules={[{ required: true }]}>
                                                            <Select onChange={handleTitleChange}>
                                                                <Option value="Mr.">Mr</Option><Option value="Mrs.">Mrs</Option><Option value="Miss.">Miss</Option>
                                                                <Option value="Mast.">Mast</Option><Option value="Baby.">Baby</Option><Option value="Bro.">Bro</Option>
                                                                <Option value="B/O.">B/O</Option><Option value="Dr.">Dr</Option><Option value="Sr.">Sr</Option><Option value="Fr.">Fr</Option>
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="first_name" label="First Name" rules={[{ required: true }]}>
                                                            <Input placeholder="First Name" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="middle_name" label="Middle Name">
                                                            <Input placeholder="Middle Name" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="last_name" label="Last Name">
                                                            <Input placeholder="Last Name" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="mobile" label="Mobile Number" rules={[{ pattern: /^[6-9][0-9]{9}$/, message: 'Invalid mobile number', required: true }]}>
                                                            <Input placeholder="Mobile Number" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>

                                                        <Form.Item name="Address" label="Address"><TextArea rows={1} /></Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={24} xs={24} md={12} lg={12}>
                                                        <Row gutter={[4, 0]}>
                                                            <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                                                <Form.Item name="gender" label="Gender" rules={[{ required: true }]}>
                                                                    <Select>
                                                                        <Option value="Male">Male</Option>
                                                                        <Option value="Female">Female</Option>
                                                                        <Option value="Other">Other</Option>
                                                                    </Select>
                                                                </Form.Item>
                                                            </Col>
                                                            <Col span={12} sm={12} xs={12} md={8} lg={8}>
                                                                <Form.Item name="dob" label="Date Of Birth" rules={[{ required: true, message: "Please select DOB!" }]}>
                                                                    <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" onChange={(date, dateString) => calculateAge(date, dateString)} />
                                                                </Form.Item>
                                                            </Col>
                                                            <Col span={12} sm={12} xs={12} md={8} lg={8}>
                                                                <Form.Item label="Age (Y / M / D)" required>
                                                                    <Input.Group compact>
                                                                        <Form.Item name="age" noStyle rules={[{ required: true }]}>
                                                                            <InputNumber placeholder="Y" min={0} onChange={() => convertDiffToDate('age')} style={{ width: '33%' }} />
                                                                        </Form.Item>
                                                                        <Form.Item name="age_month" noStyle>
                                                                            <InputNumber placeholder="M" min={0} max={11} onChange={() => convertDiffToDate('age_month')} style={{ width: '33%' }} />
                                                                        </Form.Item>
                                                                        <Form.Item name="age_days" noStyle>
                                                                            <InputNumber placeholder="D" min={0} max={31} onChange={() => convertDiffToDate('age_days')} style={{ width: '33%' }} />
                                                                        </Form.Item>
                                                                    </Input.Group>
                                                                </Form.Item>
                                                            </Col>
                                                        </Row>
                                                    </Col>
                                                </Row>

                                                <Row gutter={[4, 0]}>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="patient_category" label="Patient Category" rules={[{ required: true }]} initialValue={2}>
                                                            <Select onChange={handlePatientCategoryChange} showSearch optionFilterProp="children"
                                                                filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {patientCategories.map(category => (
                                                                    <Option key={category.id} value={category.id}>{category.category_name}</Option>
                                                                ))}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item noStyle shouldUpdate>
                                                            {({ getFieldValue }) => getFieldValue('patient_category') == '5' ? (
                                                                <Form.Item name="ip_ad_date" label="Admission Date" rules={[{ required: true }]}>
                                                                    <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
                                                                </Form.Item>
                                                            ) : null}
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item noStyle shouldUpdate>
                                                            {({ getFieldValue }) => getFieldValue('patient_category') == '5' ? (
                                                                <Form.Item name="ward_type" label="Ward Type">
                                                                    <Select onChange={handleWardTypeChange} showSearch optionFilterProp="children"
                                                                        filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                        {wards.map(ward => <Option key={ward.bed_type} value={ward.bed_type}>{ward.bed_type}</Option>)}
                                                                    </Select>
                                                                </Form.Item>
                                                            ) : null}
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item noStyle shouldUpdate>
                                                            {({ getFieldValue }) => getFieldValue('patient_category') == '5' ? (
                                                                <Form.Item name="rooms_no" label="Room No">
                                                                    <Select showSearch optionFilterProp="children"
                                                                        filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                        {rooms.map(room => <Option key={room.room_number} value={room.room_number}>{room.room_number}</Option>)}
                                                                    </Select>
                                                                </Form.Item>
                                                            ) : null}
                                                        </Form.Item>
                                                    </Col>
                                                </Row>

                                                <SectionDivider label="VISIT INFORMATION" mode="revisit" />

                                                <Row gutter={[4, 0]}>
                                                    <Col span={8} sm={12} xs={12} md={5} lg={5}>
                                                        <Form.Item name="department" label="Department" rules={[{ required: true }]}>
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {departments.map(dept => <Option key={dept.dep_id} value={dept.dep_id}>{dept.dep_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={5} lg={5}>
                                                        <Form.Item name="c_doctor" label="Consulting Doctor" rules={[{ required: true }]}>
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {doctors.map((doctor, index) => (
                                                                    <Option
                                                                        key={doctor.doc_id || `${doctor.doc_name}-${index}`}
                                                                        value={doctor.doc_id}
                                                                    >
                                                                        {doctor.doc_name}
                                                                    </Option>
                                                                ))}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={5} lg={5}>
                                                        <Form.Item
                                                            name="referral"
                                                            label={
                                                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                                                    <span>Referral</span>
                                                                    <Tooltip title="Add Referral">
                                                                        <PlusOutlined
                                                                            style={{ color: '#1890ff', cursor: 'pointer', fontSize: '13px' }}
                                                                            onClick={handleAddReferral}
                                                                        />
                                                                    </Tooltip>
                                                                    <Tooltip title="Refresh Referrals">
                                                                        <ReloadOutlined
                                                                            style={{ color: '#52c41a', cursor: 'pointer', fontSize: '13px' }}
                                                                            onClick={handleRefreshReferrals}
                                                                        />
                                                                    </Tooltip>
                                                                </div>
                                                            }
                                                        >
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {referrals.map(referral => <Option key={referral.id} value={referral.id}>{referral.referral_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={5} lg={5}>
                                                        <Form.Item name="c_type" label="Consultation Type" rules={[{ required: true }]}>
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {consultationTypes.map(type => <Option key={type.consultation_type_id} value={type.consultation_type_id}>{type.consultation_type}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={4} lg={4}>
                                                        <Form.Item name="c_fees" label="Consultation Fees">
                                                            <Input readOnly />
                                                        </Form.Item>
                                                    </Col>
                                                </Row>

                                                <Form.Item name="bill" noStyle><Input type="hidden" /></Form.Item>
                                                <Form.Item name="save" noStyle><Input type="hidden" /></Form.Item>

                                                <div className="pr-main-form-area">
                                                    <div className="pr-actions">
                                                        <Button
                                                            color="danger"
                                                            variant="solid"
                                                            loading={loading}
                                                            onClick={() => onSubmitButtonClick("bill")}
                                                            className="pr-btn-primary"
                                                            icon={<FileAddOutlined />}
                                                            style={{ background: '#c0392b', borderColor: '#c0392b' }}
                                                        >
                                                            Update & Generate Visit ID
                                                            <span className="pr-btn-kbd">Alt+B</span>
                                                        </Button>
                                                        <Button
                                                            type="default"
                                                            loading={loading}
                                                            onClick={() => onSubmitButtonClick("save")}
                                                            className="pr-btn-primary"
                                                            icon={<SaveOutlined />}
                                                            style={{ borderColor: '#c0392b', color: '#c0392b' }}
                                                        >
                                                            Update Only
                                                            <span className="pr-btn-kbd-dark" style={{ color: '#c0392b', background: 'rgba(192,57,43,0.08)', borderColor: 'rgba(192,57,43,0.25)' }}>Alt+V</span>
                                                        </Button>
                                                        <Tooltip title="Reset form (Alt+R)">
                                                            <Button
                                                                icon={<ReloadOutlined />}
                                                                onClick={() => { form.resetFields(); searchForm.resetFields(); setExistingPatient(false); setPatientData(null); setAdvanceBalance(0); setOverallPending(0); }}
                                                                style={{ borderRadius: 'var(--radius-sm)', height: 40, borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                                                            />
                                                        </Tooltip>
                                                        <Button
                                                            type="dashed"
                                                            className="pr-side-toggle-btn"
                                                            style={{
                                                                borderRadius: "var(--radius-sm)",
                                                                height: 40,
                                                                color: "white",
                                                                backgroundColor: "forestgreen"
                                                            }}
                                                            onClick={() => setShowSideCard(!showSideCard)}
                                                        >
                                                            {showSideCard ? "Hide Additional Config" : "Show Additional Config"}
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* {showSideCard && ( */}

                                            <div className="pr-sidebar-area" style={{ display: showSideCard ? "block" : "none" }}>
                                                {/* ADDITIONAL PATIENT INFORMATION SIDE CARD */}
                                                <SectionDivider label="ADDITIONAL PATIENT INFORMATION" mode="revisit" />

                                                <Row gutter={[4, 0]}>
                                                    <Col span={24} sm={24} xs={24} md={24} lg={24}>
                                                        {/* <Form.Item name="Address" label="Address"><TextArea rows={1} /></Form.Item> */}
                                                        <Form.Item name="alter_mobile" label="Alter Number" rules={[{ pattern: /^[6-9][0-9]{9}$/, message: 'Invalid mobile number' }]}>
                                                            <Input placeholder="Alternate Mobile" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="area" label="Area"><Input placeholder="Enter Area" /></Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="city" label="City" rules={[{ required: true }]} initialValue="CT0170">
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {cities.map(city => <Option key={city.city_id} value={city.city_id}>{city.city_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="state" label="State" initialValue="ST0031">
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {states.map(state => <Option key={state.state_id} value={state.state_id}>{state.state_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="country" label="Country" initialValue="CM0001">
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {countries.map(country => <Option key={country.country_id} value={country.country_id}>{country.country_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="blood_group" label="Blood Group">
                                                            <Select>
                                                                <Option value="A+">A+</Option><Option value="A-">A-</Option><Option value="B+">B+</Option><Option value="B-">B-</Option>
                                                                <Option value="AB+">AB+</Option><Option value="AB-">AB-</Option><Option value="O+">O+</Option><Option value="O-">O-</Option>
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="rate_plan" label="Rate Plan" rules={[{ required: true }]} initialValue="ORG0001">
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {organizations.map(org => <Option key={org.org_id} value={org.org_id}>{org.org_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="i_company" label="Insurance Available" rules={[{ required: true }]} initialValue="N">
                                                            <Select>
                                                                <Option value="N">NO</Option>
                                                                <Option value="Y">YES</Option>
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                </Row>
                                            </div>
                                            {/* )} */}
                                        </div>
                                    </Form>
                                </div>
                            </div>
                        </div>
                    </div>

                ) : (
                    /* ═══════════ NEW REGISTRATION ═══════════ */
                    <div className="pr-form-card">
                        <div className="pr-form-card-header new-reg">
                            <h4>🆕 NEW PATIENT REGISTRATION</h4>
                            <span className="pr-pat-badge" >NEW PATIENT</span>
                        </div>
                        <div className="pr-form-card-body">
                            <div className="pr-search-section" style={{ background: "#f9fbfc", padding: "10px", borderRadius: "var(--radius-sm)", marginBottom: "15px", border: "1px solid var(--border)" }}>
                                <h6 style={{ fontSize: 13, fontWeight: 700, fontFamily: "var(--font-head)", color: "var(--accent)" }}>🔍 SEARCH PATIENT</h6>

                                <div className="pr-search-panel">
                                    <div className="">
                                        {message.content && <Alert className="pr-alert" message={message.content} type={message.type} showIcon style={{ marginBottom: 10 }} />}
                                        <Form form={searchForm} onFinish={handleSearch} layout="vertical">
                                            <Row gutter={[6, 0]} align="bottom">
                                                <Col xs={16} sm={16} md={18} lg={18}>
                                                    <Form.Item name="search_patient" label="Patient ID / Mobile Number" style={{ marginBottom: 0 }}>
                                                        <Input
                                                            id="patient-search-input"
                                                            prefix={<SearchOutlined style={{ color: 'var(--accent)' }} />}
                                                            maxLength={15}
                                                            size="large"
                                                            placeholder="Enter Patient ID or Mobile (F2 to focus)"
                                                            style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border)' }}
                                                            suffix={<span style={{ fontFamily: 'monospace', fontSize: 10, color: '#aaa', background: '#f3f3f3', borderRadius: 3, padding: '1px 6px' }}>F2</span>}
                                                        />
                                                    </Form.Item>
                                                </Col>
                                                <Col xs={8} sm={8} md={6} lg={6}>
                                                    <Form.Item style={{ marginBottom: 0 }}>
                                                        <Button
                                                            type="primary"
                                                            htmlType="submit"
                                                            loading={searchLoading}
                                                            icon={<SearchOutlined />}
                                                            className="pr-search-btn"
                                                            style={{ background: 'var(--accent)', borderColor: 'var(--accent)', width: '100%' }}
                                                        >
                                                            Search <span className="pr-btn-kbd">Alt+S</span>
                                                        </Button>
                                                    </Form.Item>
                                                </Col>
                                            </Row>
                                        </Form>
                                    </div>

                                    <Form form={form} onFinish={handleSubmit} layout="vertical" className="form_reg" preserve={true}>
                                        {/* <div style={{ display: "flex", gap: "15px" }}> */}
                                        <div className="pr-form-content-wrapper">
                                            <div style={{ flex: 1, overflow: "hidden" }}>

                                                <Row gutter={[4, 0]}>
                                                    <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                                        <Form.Item name="reg_fees" label="Registration Card Fees" rules={[{ required: true }]}>
                                                            <Select><Option value="">SELECT</Option><Option value="Yes">Yes</Option><Option value="No">No</Option></Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                                        <Form.Item name="d_c_fees" label="Doctor Consultation Fees" rules={[{ required: true }]}>
                                                            <Select onChange={handleDoctorFeesChange}><Option value="">SELECT</Option><Option value="Yes">Yes</Option><Option value="No">No</Option></Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                                        <Form.Item noStyle shouldUpdate>
                                                            {({ getFieldValue }) => getFieldValue('d_c_fees') === 'Yes' ? (
                                                                <Form.Item name="card_type" label="Card Type" rules={[{ required: true }]}>
                                                                    <Select onChange={handleCardTypeChange}>
                                                                        <Option value="new_card">New Consult</Option>
                                                                        <Option value="old_card">Old Consult</Option>
                                                                    </Select>
                                                                </Form.Item>
                                                            ) : null}
                                                        </Form.Item>
                                                    </Col>
                                                </Row>

                                                <SectionDivider label="BASIC INFORMATION" mode="new-reg" />

                                                <Row gutter={[4, 0]}>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="title" label="Title" rules={[{ required: true }]}>
                                                            <Select onChange={handleTitleChange}>
                                                                <Option value="">SELECT</Option>
                                                                <Option value="Mr.">Mr</Option><Option value="Mrs.">Mrs</Option><Option value="Miss.">Miss</Option>
                                                                <Option value="Mast.">Mast</Option><Option value="Baby.">Baby</Option><Option value="Bro.">Bro</Option>
                                                                <Option value="B/O.">B/O</Option><Option value="Dr.">Dr</Option><Option value="Sr.">Sr</Option><Option value="Fr.">Fr</Option>
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="first_name" label="First Name" rules={[{ required: true }]}>
                                                            <Input placeholder="First Name" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="middle_name" label="Middle Name">
                                                            <Input placeholder="Middle Name" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="last_name" label="Last Name">
                                                            <Input placeholder="Last Name" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={4} lg={4}>
                                                        <Form.Item name="mobile" label="Mobile Number" rules={[{ pattern: /^[6-9][0-9]{9}$/, message: 'Invalid mobile number', required: true }]}>
                                                            <Input placeholder="Mobile Number" />
                                                        </Form.Item>
                                                    </Col>

                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="Address" label="Address"><TextArea rows={1} placeholder="Enter Address" /></Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={24} xs={24} md={14} lg={14}>
                                                        <Row gutter={[4, 0]}>
                                                            <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                                                <Form.Item name="gender" label="Gender" rules={[{ required: true }]}>
                                                                    <Select>
                                                                        <Option value="">SELECT</Option>
                                                                        <Option value="Male">Male</Option>
                                                                        <Option value="Female">Female</Option>
                                                                        <Option value="Other">Other</Option>
                                                                    </Select>
                                                                </Form.Item>
                                                            </Col>
                                                            <Col span={12} sm={12} xs={12} md={6} lg={6}>
                                                                <Form.Item name="dob" label="Date Of Birth" rules={[{ required: true, message: "Please select your Date of Birth!" }]}>
                                                                    <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" onChange={(date, dateString) => calculateAge(date, dateString)} />
                                                                </Form.Item>
                                                            </Col>
                                                            <Col span={12} sm={12} xs={12} md={10} lg={10}>
                                                                <Form.Item label="Age (Y / M / D)" required>
                                                                    <Input.Group compact>
                                                                        <Form.Item name="age" noStyle rules={[{ required: true }]} initialValue="0">
                                                                            <InputNumber placeholder="Y" min={0} onChange={() => convertDiffToDate('age')} style={{ width: '33%' }} />
                                                                        </Form.Item>
                                                                        <Form.Item name="age_month" noStyle rules={[{ required: true }]} initialValue="0">
                                                                            <InputNumber placeholder="M" min={0} max={11} onChange={() => convertDiffToDate('age_month')} style={{ width: '33%' }} />
                                                                        </Form.Item>
                                                                        <Form.Item name="age_days" noStyle rules={[{ required: true }]} initialValue="0">
                                                                            <InputNumber placeholder="D" min={0} max={31} onChange={() => convertDiffToDate('age_days')} style={{ width: '33%' }} />
                                                                        </Form.Item>
                                                                    </Input.Group>
                                                                </Form.Item>
                                                            </Col>
                                                        </Row>
                                                    </Col>
                                                </Row>

                                                <Row gutter={[4, 0]}>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item name="patient_category" label="Patient Category" rules={[{ required: true }]} initialValue="2">
                                                            <Select onChange={handlePatientCategoryChange} showSearch optionFilterProp="children"
                                                                filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                <Option value="2">OP</Option>
                                                                {patientCategories.map(category => <Option key={category.id} value={category.id}>{category.category_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item noStyle shouldUpdate>
                                                            {({ getFieldValue }) => getFieldValue('patient_category') == '5' ? (
                                                                <Form.Item name="ip_ad_date" label="Admission Date" rules={[{ required: true }]}>
                                                                    <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
                                                                </Form.Item>
                                                            ) : null}
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item noStyle shouldUpdate>
                                                            {({ getFieldValue }) => getFieldValue('patient_category') == '5' ? (
                                                                <Form.Item name="ward_type" label="Ward Type">
                                                                    <Select onChange={handleWardTypeChange} showSearch optionFilterProp="children"
                                                                        filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                        {wards.map(ward => <Option key={ward.bed_type} value={ward.bed_type}>{ward.bed_type}</Option>)}
                                                                    </Select>
                                                                </Form.Item>
                                                            ) : null}
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                                        <Form.Item noStyle shouldUpdate>
                                                            {({ getFieldValue }) => getFieldValue('patient_category') == '5' ? (
                                                                <Form.Item name="rooms_no" label="Room No">
                                                                    <Select showSearch optionFilterProp="children"
                                                                        filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                        {rooms.map(room => <Option key={room.room_number} value={room.room_number}>{room.room_number}</Option>)}
                                                                    </Select>
                                                                </Form.Item>
                                                            ) : null}
                                                        </Form.Item>
                                                    </Col>
                                                </Row>

                                                <SectionDivider label="VISIT INFORMATION" mode="new-reg" />

                                                <Row gutter={[4, 0]}>
                                                    <Col span={8} sm={12} xs={12} md={5} lg={5}>
                                                        <Form.Item name="department" label="Department" rules={[{ required: true }]} initialValue="DEP0001">
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {departments.map(dept => <Option key={dept.dep_id} value={dept.dep_id}>{dept.dep_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={5} lg={5}>
                                                        <Form.Item name="c_doctor" label="Consulting Doctor" rules={[{ required: true }]}>
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {doctors.map((doctor, index) => (
                                                                    <Option
                                                                        key={doctor.doc_id || `${doctor.doc_name}-${index}`}
                                                                        value={doctor.doc_id}
                                                                    >
                                                                        {doctor.doc_name}
                                                                    </Option>
                                                                ))}
                                                            </Select>

                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={5} lg={5}>
                                                        <Form.Item
                                                            name="referral"
                                                            label={
                                                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                                                    <span>Referral</span>
                                                                    <Tooltip title="Add Referral">
                                                                        <PlusOutlined
                                                                            style={{ color: '#1890ff', cursor: 'pointer', fontSize: '13px' }}
                                                                            onClick={handleAddReferral}
                                                                        />
                                                                    </Tooltip>
                                                                    <Tooltip title="Refresh Referrals">
                                                                        <ReloadOutlined
                                                                            style={{ color: '#52c41a', cursor: 'pointer', fontSize: '13px' }}
                                                                            onClick={handleRefreshReferrals}
                                                                        />
                                                                    </Tooltip>
                                                                </div>
                                                            }
                                                        >
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {referrals.map(referral => <Option key={referral.id} value={referral.id}>{referral.referral_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={5} lg={5}>
                                                        <Form.Item name="c_type" label="Consultation Type" rules={[{ required: true }]} initialValue="1">
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {consultationTypes.map(type => <Option key={type.consultation_type_id} value={type.consultation_type_id}>{type.consultation_type}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={8} sm={12} xs={12} md={4} lg={4}>
                                                        <Form.Item name="c_fees" label="Consultation Fees" initialValue="0">
                                                            <Input readOnly />
                                                        </Form.Item>
                                                    </Col>
                                                </Row>

                                                <Form.Item name="bill" noStyle><Input type="hidden" /></Form.Item>
                                                <Form.Item name="save" noStyle><Input type="hidden" /></Form.Item>
                                                <div className="pr-main-form-area">
                                                    <div className="pr-actions">
                                                        <Button
                                                            type="primary"
                                                            loading={loading}
                                                            onClick={() => onSubmitButtonClick("bill")}
                                                            className="pr-btn-primary"
                                                            icon={<FileAddOutlined />}
                                                            style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
                                                        >
                                                            Save & Generate Visit ID
                                                            <span className="pr-btn-kbd">Alt+B</span>
                                                        </Button>
                                                        <Button
                                                            type="default"
                                                            loading={loading}
                                                            onClick={() => onSubmitButtonClick("save")}
                                                            className="pr-btn-primary"
                                                            icon={<SaveOutlined />}
                                                            style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
                                                        >
                                                            Save Only
                                                            <span className="pr-btn-kbd-dark">Alt+V</span>
                                                        </Button>
                                                        <Tooltip title="Reset form (Alt+R)">
                                                            <Button
                                                                icon={<ReloadOutlined />}
                                                                onClick={() => { form.resetFields(); searchForm.resetFields(); setExistingPatient(false); setPatientData(null); setAdvanceBalance(0); setOverallPending(0); }}
                                                                style={{ borderRadius: 'var(--radius-sm)', height: 40, borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                                                            />
                                                        </Tooltip>
                                                        <Button
                                                            type="dashed"
                                                            className="pr-side-toggle-btn"
                                                            style={{
                                                                borderRadius: "var(--radius-sm)",
                                                                height: 40,
                                                                color: "white",
                                                                backgroundColor: "forestgreen"
                                                            }}
                                                            onClick={() => setShowSideCard(!showSideCard)}

                                                        >
                                                            {showSideCard ? "Hide Additional Config" : "Show Additional Config"}
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* <div style={{ display: showSideCard ? "block" : "none", width: "320px", flexShrink: 0, paddingLeft: "15px", borderLeft: "1px solid var(--border)", backgroundColor: "var(--bg-section)" }}> */}
                                            {/* {showSideCard && ( */}

                                            <div className="pr-sidebar-area" style={{ display: showSideCard ? "block" : "none" }}>
                                                {/* ADDITIONAL PATIENT INFORMATION SIDE CARD */}
                                                <SectionDivider label="ADDITIONAL PATIENT INFORMATION" mode="new-reg" />

                                                <Row gutter={[4, 0]}>
                                                    <Col span={24} sm={24} xs={24} md={24} lg={24}>
                                                        {/* <Form.Item name="Address" label="Address"><TextArea rows={1} placeholder="Enter Address" /></Form.Item> */}
                                                        <Form.Item name="alter_mobile" label="Alter Number" rules={[{ pattern: /^[6-9][0-9]{9}$/, message: 'Invalid mobile number' }]}>
                                                            <Input placeholder="Alternate Mobile" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="area" label="Area"><Input placeholder="Enter Area" /></Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="city" label="City" rules={[{ required: true }]} initialValue="CT0170">
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                <Option value="CT0170">COIMBATORE</Option>
                                                                {cities.map(city => <Option key={city.city_id} value={city.city_id}>{city.city_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="state" label="State" initialValue="ST0031">
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                <Option value="ST0031">TAMILNADU</Option>
                                                                {states.map(state => <Option key={state.state_id} value={state.state_id}>{state.state_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="country" label="Country" initialValue="CM0001">
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                <Option value="CM0001">INDIA</Option>
                                                                {countries.map(country => <Option key={country.country_id} value={country.country_id}>{country.country_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="blood_group" label="Blood Group">
                                                            <Select>
                                                                <Option value="">SELECT</Option>
                                                                <Option value="A+">A+</Option><Option value="A-">A-</Option><Option value="B+">B+</Option><Option value="B-">B-</Option>
                                                                <Option value="AB+">AB+</Option><Option value="AB-">AB-</Option><Option value="O+">O+</Option><Option value="O-">O-</Option>
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="rate_plan" label="Rate Plan" rules={[{ required: true }]} initialValue="ORG0001">
                                                            <Select showSearch optionFilterProp="children" filterOption={(input, option) => option?.children?.toLowerCase().includes(input.toLowerCase())}>
                                                                {organizations.map(org => <Option key={org.org_id} value={org.org_id}>{org.org_name}</Option>)}
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24} sm={12} xs={12} md={24} lg={24}>
                                                        <Form.Item name="i_company" label="Insurance Available" rules={[{ required: true }]} initialValue="N">
                                                            <Select>
                                                                <Option value="N">NO</Option>
                                                                <Option value="Y">YES</Option>
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                </Row>


                                            </div>
                                            {/* )} */}
                                        </div>
                                    </Form>
                                </div>
                            </div>
                        </div>
                    </div>
                )}


                {/* ── Patient History Table ── */}
                <Row>
                    <Col xs={0} md={24} sm={24} lg={24} xl={24}>
                        <div className="pr-table-section">
                            <div className="pr-table-header">
                                <h5>🩺 LAST REGISTERED PATIENT HISTORY</h5>
                            </div>
                            <div className="pr-table-wrap">
                                <Table striped bordered hover size="sm" className="mb-0">
                                    <thead className="text-center">
                                        <tr>
                                            {datalist.length > 0 && Object.keys(datalist[0]).map((key) => (
                                                <th key={key}>{key.replace(/_/g, ' ')}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {datalist.map((item, index) => (
                                            <tr key={index}>
                                                {Object.keys(item).map((key) => (
                                                    <td key={key}>{item[key]}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>
                        </div>
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default PatientRegistration;