import React, { useState, useEffect } from 'react';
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
    Spin
} from 'antd';
import { Table } from 'react-bootstrap';
import axios from 'axios';
import { NODE_BASE_URL, BASE_URL } from '../../App';
import { setPageMeta } from '../utils/setPageMeta';
import { useNavigate } from 'react-router-dom';
import { UserOutlined, MailOutlined, PhoneOutlined, LockOutlined } from '@ant-design/icons';
import Swal from 'sweetalert2';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

const PatientRegistration = () => {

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

    useEffect(() => {
        setPageMeta("Patient Search");
        Promise.all([fetchInitialData(),fetchInitialDatalist()]);
    }, []);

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

         // Fetch initial data
        const fetchInitialData = async () => {
            setLoading(true);
            try {
                const data = {
                   // patient_id: '2504002'
                }
                const response = await axios.get(NODE_BASE_URL + '/registration/search_patient', data);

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
                setLoading(false);
            } catch (error) {
                console.error('Error fetching initial data:', error);
                Swal.fire('error', error?.data?.data?.message || 'Error fetching initial data', 'error');
            }
        };

    const handleSearch = async (values) => {
        setSearchLoading(true);
        try {
            const response = await axios.post(NODE_BASE_URL + '/registration/search_patient_update/search_patient_update', {
                search_patient: values.search_patient
            });

            if (response.data.count > 0) {
                setPatientData(response.data.pat_id);
                setExistingPatient(true);

                // Set form values for existing patient
                const patient = response.data.search_select[0];
                form.setFieldsValue({
                    pat_id: response.data.pat_id,
                    title: patient.title,
                    first_name: patient.first_name,
                    middle_name: patient.middle_name,
                    last_name: patient.last_name,
                    mobile: patient.mobile_number,
                    alter_mobile: patient.alter_mobile,
                    gender: patient.gender,
                    dob: patient.dob ? dayjs(patient.dob, 'YYYY-MM-DD') : null,
                    // age: patient.age || 0,
                    // age_month: patient.age_month || 0,
                    // age_days: patient.age_days || 0,
                    age: parseInt(patient.age_year) || 0,
                    age_month: parseInt(patient.age_month) || 0,
                    age_days: parseInt(patient.age_days) || 0,
                    Address: patient.patient_address,
                    area: patient.patient_area,
                    city: response.data.city_select[0].city_id,
                    state: response.data.state_select?.[0]?.state_id,
                    country: response.data.country_select[0].country_id,
                    blood_group: patient.blood_group,
                    rate_plan: response.data.org_select[0].org_id,
                    i_company: patient.insurance_company,
                    department: response.data.dep_select[0].dep_id,
                    c_doctor: patient.cosulting_doctor || undefined,
                    c_type: response.data.consultation_selectt[0].consultation_type_id,
                    c_fees: 0,
                    reg_fees: '',
                    d_c_fees: '',
                    card_type: '',
                    patient_category: '',
                    ip_ad_date: null,
                    ward_type: '',
                    rooms_no: ''
                });
            } else {
                setExistingPatient(false);
                setPatientData(null);
                form.resetFields();
            }
        } catch (error) {
            console.error('Error searching patient:', error);
            //setMessage({ type: 'error', content: 'Error searching patient' });
            Swal.fire('error', error?.data?.data?.message || 'Error submitting form', 'error');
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

            // setMessage({
            //     type: 'success',
            //     content: existingPatient ? 'Patient updated successfully' : 'Patient created successfully'
            // });

            Swal.fire('success', existingPatient ? 'Patient updated successfully' : 'Patient created successfully', 'success');

            if (response.data.data == 'bill_create') {
                //'patient_id' => $pat_id, 'bill_id' => $bill_id_final, 'visit_id' => $visit_id_final
                navigate('/Billing/Bill_items/' + response.data.patient_id + '/' + response.data.bill_id + '/' + response.data.visit_id);
            }

            setExistingPatient(false);
            setPatientData(null);
            form.resetFields();

        } catch (error) {
            console.error('Error submitting form:', error);
            //setMessage({ type: 'error', content: 'Error submitting form' });
            Swal.fire('error', error?.data?.data?.message || 'Error submitting form', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDoctorFeesChange = (value) => {
        if (value === 'Yes') {
            form.setFieldsValue({ c_fees: 150 });
        } else {
            form.setFieldsValue({ c_fees: 0 });
        }
    };

    const handleCardTypeChange = (value) => {
        form.setFieldsValue({ c_fees: 150 }); // Same fee for both card types in the example
    };

    const handlePatientCategoryChange = (value) => {

        const isIP = value == '5'; // Assuming 5 is IP category
        form.setFieldsValue({
            ip_ad_date: '',
            ward_type: '',
            rooms_no: ''
        });
    };

    const handleWardTypeChange = async (value) => {
        setRooms([]);
        form.setFieldsValue({
            rooms_no: ''
        })
        try {

            const response = await axios.post(BASE_URL +'/get_rooms_no', { ward_type: value });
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

            form.setFieldsValue({
                age: years,
                age_month: months,
                age_days: days
            });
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
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <Spin size="large" />
            </div>
        );
    }

    const css = `
                    .form_update .ant-form-item-label > label {
            color: #005b66 !important;
            }
                .form_reg .ant-form-item-label > label {
                            color: rgba(39, 55, 67, 0.61) !important;
                            }

      `

    return (
        <div className="right_col" role="main">
            <style>{css}</style>
            <center>
                {/* <h4>OP/IP REGISTRATION</h4> */}
                {message.content && (
                    <Alert
                        message={message.content}
                        type={message.type}
                        showIcon
                        style={{ marginBottom: 16 }}
                    />
                )}
            </center>

            <Form
                form={searchForm}
                onFinish={handleSearch}
                layout="vertical"
                style={{ maxWidth: 600, margin: "auto" }}
            >
                <Row >

                    <Col span={24}>

                        <Row gutter={[20, 20]}>
                            <Col xs={12} md={12} sm={12} lg={12} xl={12}>
                                <Form.Item
                                    name="search_patient"
                                    label="Patient ID"
                                    style={{ fontWeight: 'bold' }}
                                // rules={[{ required: true, message: "Please input your Patient ID!" }]}
                                >
                                    <Input prefix={<UserOutlined />} maxLength={15} size="large" variant="underlined" placeholder="Enter Patient ID (or) Mobile" />
                                </Form.Item>
                            </Col>
                            <Col xs={12} md={12} sm={12} lg={12} xl={12}>
                                <Form.Item>
                                    <Button type="primary" htmlType="submit" style={{ width: "50%", marginTop: '33px'}}>
                                        Search
                                    </Button>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </Form>

            {existingPatient ? (
                <>
                    <center>
                        <h4 style={{ marginTop: 20, borderColor: '#00acc1', color: '#00acc1' }}> <span style={{ size: '30px' }}>📑</span> REVISIT REGISTRATION</h4>
                    </center>
                    <Form
                        form={form}
                        onFinish={handleSubmit}
                        layout="vertical"
                        className="form_update"
                        style={{ marginTop: 20, color: 'crimson' }}
                    >
                        <Form.Item name="pat_id" initialValue={patientData} hidden>
                            <Input />
                        </Form.Item>

                        <Row gutter={[5, 5]}>
                            <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                <Form.Item name="reg_fees" label="Registration Card Fees" rules={[{ required: true }]}>
                                    <Select>
                                        <Option value="">SELECT</Option>
                                        <Option value="Yes">Yes</Option>
                                        <Option value="No">No</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                <Form.Item name="d_c_fees" label="Doctor Consultation Fees" rules={[{ required: true }]}>
                                    <Select onChange={handleDoctorFeesChange}>
                                        <Option value="">SELECT</Option>
                                        <Option value="Yes">Yes</Option>
                                        <Option value="No">No</Option>
                                    </Select>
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

                        <Divider orientation="center" style={{ borderColor: '#00acc1', color: '#00acc1' }}>BASIC INFORMATION</Divider>

                        <Row gutter={[5, 5]}>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="title" label="Title" rules={[{ required: true }]}>
                                    <Select>
                                        <Option value="Mr.">Mr</Option>
                                        <Option value="Mrs.">Mrs</Option>
                                        <Option value="Miss.">Miss</Option>
                                        <Option value="Mast.">Mast</Option>
                                        <Option value="Baby.">Baby</Option>
                                        <Option value="Bro.">Bro</Option>
                                        <Option value="B/O.">B/O</Option>
                                        <Option value="Dr.">Dr</Option>
                                        <Option value="Sr.">Sr</Option>
                                        <Option value="Fr.">Fr</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="first_name" label="First Name" rules={[{ required: true }]}>
                                    <Input placeholder="Enter First Name" />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="middle_name" label="Middle Name">
                                    <Input placeholder="Enter Middle Name" />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="last_name" label="Last Name">
                                    <Input placeholder="Enter Last Name" />
                                </Form.Item>
                            </Col>
                            {/* </Row>

                        <Row gutter={16}> */}
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item
                                    name="mobile"
                                    label="Mobile Number"
                                    rules={[
                                        { pattern: /^[6-9][0-9]{9}$/, message: 'Invalid mobile number', required: true }
                                    ]}
                                >
                                    <Input placeholder="Enter Mobile Number" />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item
                                    name="alter_mobile"
                                    label="Alter Number"
                                    rules={[
                                        { pattern: /^[6-9][0-9]{9}$/, message: 'Invalid mobile number' }
                                    ]}
                                >
                                    <Input placeholder="Enter Alter Mobile Number" />
                                </Form.Item>
                            </Col>

                            <Col span={8} sm={24} xs={24} md={12} lg={12}>
                                <Row gutter={[5, 5]}>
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
                                        <Form.Item name="dob" label="Date Of Birth" rules={[{ required: true, message: "Please select your Date of Birth!" }]}>
                                            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" onChange={(date, dateString) => calculateAge(date, dateString)} />
                                        </Form.Item>
                                    </Col>
                                    <Col span={12} sm={12} xs={12} md={8} lg={8}>
                                        {/* <Col span={8} sm={12} xs={12} md={6} lg={6}> */}
                                        <Form.Item label="Age" required>
                                            <Input.Group compact>
                                                <Form.Item
                                                    name="age"
                                                    noStyle
                                                    rules={[{ required: true }]}
                                                >
                                                    <InputNumber
                                                        placeholder="Y"
                                                        min={0}
                                                        onChange={() => convertDiffToDate('age')}
                                                        style={{ width: '33%' }}
                                                    />
                                                </Form.Item>
                                                <Form.Item
                                                    name="age_month"
                                                    noStyle
                                                //rules={[{ required: true }]}
                                                >
                                                    <InputNumber
                                                        placeholder="M"
                                                        min={0}
                                                        max={11}
                                                        onChange={() => convertDiffToDate('age_month')}
                                                        style={{ width: '33%' }}
                                                    />
                                                </Form.Item>
                                                <Form.Item
                                                    name="age_days"
                                                    noStyle
                                                //rules={[{ required: true }]}
                                                >
                                                    <InputNumber
                                                        placeholder="D"
                                                        min={0}
                                                        max={31}
                                                        onChange={() => convertDiffToDate('age_days')}
                                                        style={{ width: '33%' }}
                                                    />
                                                </Form.Item>
                                            </Input.Group>
                                        </Form.Item>
                                        {/* </Col> */}
                                    </Col>
                                </Row>


                            </Col>
                            {/* </Row>

                        <Row gutter={16}> */}

                        </Row>

                        <Row gutter={[5, 5]}>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item
                                    name="patient_category"
                                    label="Patient Category"
                                    rules={[{ required: true }]}
                                >
                                    <Select onChange={handlePatientCategoryChange} showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {patientCategories.map(category => (
                                            <Option key={category.id} value={category.id}>
                                                {category.category_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item noStyle shouldUpdate>
                                    {({ getFieldValue }) =>
                                        getFieldValue('patient_category') == '5' ? (
                                            <Form.Item name="ip_ad_date" label="Admission Date" rules={[{ required: true }]}>
                                                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
                                            </Form.Item>
                                        ) : null
                                    }
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item noStyle shouldUpdate>
                                    {({ getFieldValue }) =>
                                        getFieldValue('patient_category') == '5' ? (
                                            <Form.Item name="ward_type" label="Ward Type">
                                                <Select onChange={handleWardTypeChange} showSearch optionFilterProp="children"
                                                    filterOption={(input, option) =>
                                                        option?.children?.toLowerCase().includes(input.toLowerCase())
                                                    }>
                                                    {wards.map(ward => (
                                                        <Option key={ward.bed_type} value={ward.bed_type}>
                                                            {ward.bed_type}
                                                        </Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>
                                        ) : null
                                    }
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item noStyle shouldUpdate>
                                    {({ getFieldValue }) =>
                                        getFieldValue('patient_category') == '5' ? (
                                            <Form.Item name="rooms_no" label="Room No">
                                                <Select showSearch optionFilterProp="children"
                                                    filterOption={(input, option) =>
                                                        option?.children?.toLowerCase().includes(input.toLowerCase())
                                                    }>
                                                    {rooms.map(room => (
                                                        <Option key={room.room_number} value={room.room_number}>
                                                            {room.room_number}
                                                        </Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>
                                        ) : null
                                    }
                                </Form.Item>
                            </Col>
                        </Row>

                        <Divider orientation="center" style={{ borderColor: '#00acc1', color: '#00acc1' }}>ADDITIONAL PATIENT INFORMATION</Divider>

                        <Row gutter={[5, 5]}>
                            <Col span={8} sm={24} xs={24} md={6} lg={6}>
                                <Form.Item name="Address" label="Address">
                                    <TextArea rows={1} />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="area" label="Area">
                                    <Input placeholder="Enter Area" />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="city" label="City" rules={[{ required: true }]}>
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {cities.map(city => (
                                            <Option key={city.city_id} value={city.city_id}>
                                                {city.city_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="state" label="State">
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {states.map(state => (
                                            <Option key={state.state_id} value={state.state_id}>
                                                {state.state_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            {/* </Row>

                        <Row gutter={16}> */}
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="country" label="Country">
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {countries.map(country => (
                                            <Option key={country.country_id} value={country.country_id}>
                                                {country.country_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="blood_group" label="Blood Group">
                                    <Select>
                                        <Option value="A+">A+</Option>
                                        <Option value="A-">A-</Option>
                                        <Option value="B+">B+</Option>
                                        <Option value="B-">B-</Option>
                                        <Option value="AB+">AB+</Option>
                                        <Option value="AB-">AB-</Option>
                                        <Option value="O+">O+</Option>
                                        <Option value="O-">O-</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="rate_plan" label="Rate plan" rules={[{ required: true }]}>
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {organizations.map(org => (
                                            <Option key={org.org_id} value={org.org_id}>
                                                {org.org_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="i_company" label="Insurance Available" rules={[{ required: true }]}>
                                    <Select>
                                        <Option value="N">NO</Option>
                                        <Option value="Y">YES</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                        </Row>

                        <Divider orientation="center" style={{ borderColor: '#00acc1', color: '#00acc1' }}>VISIT INFORMATION</Divider>

                        <Row gutter={[5, 5]}>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="department" label="Department" rules={[{ required: true }]}>
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {departments.map(dept => (
                                            <Option key={dept.dep_id} value={dept.dep_id}>
                                                {dept.dep_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="c_doctor" label="Consulting Doctor" rules={[{ required: true }]}>
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {doctors.map(doctor => (
                                            <Option key={doctor.doc_name} value={doctor.doc_name}>
                                                {doctor.doc_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="c_type" label="Consultation Type" rules={[{ required: true }]}>
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {consultationTypes.map(type => (
                                            <Option key={type.consultation_type_id} value={type.consultation_type_id}>
                                                {type.consultation_type}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="c_fees" label="Consultation Fees">
                                    <Input readOnly />
                                </Form.Item>
                            </Col>
                        </Row>

                        <center style={{ marginBottom: '20px'  }}>
                            <Form.Item name="bill" noStyle>
                                <Input type="hidden" />
                            </Form.Item>
                            <Form.Item name="save" noStyle>
                                <Input type="hidden" />
                            </Form.Item>
                            <Button
                                //type="primary"
                                color="cyan"
                                variant="solid"
                                // htmlType="submit"
                                name="bill"
                                value="bill"
                                loading={loading}
                                onClick={() => onSubmitButtonClick("bill")}
                                //style={{ color: 'darkgreen', backgroundColor: 'lightgreen' }}
                            >
                                Update & Generate Visit id
                            </Button>
                            <Button
                                type="default"
                                color="cyan"
                                variant="outlined"
                                // htmlType="submit"
                                name="save"
                                value="save"
                                loading={loading}
                                style={{ marginLeft: 16 }}
                                onClick={() => onSubmitButtonClick("save")}
                            >
                                Update Only
                            </Button>
                        </center>
						<br />
                    </Form>
                </>
            ) : (
                <>
                    <center>
                        <h4 style={{ marginTop: 10, borderColor:  'brown', color: 'brown' }}>REGISTRATION</h4>
                    </center>
                    <Form
                        form={form}
                        onFinish={handleSubmit}
                        layout="vertical"
                        className="form_reg"
                    >
                        <Row gutter={[5, 5]}>
                            <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                <Form.Item name="reg_fees" label="Registration Card Fees" rules={[{ required: true }]}>
                                    <Select>
                                        <Option value="">SELECT</Option>
                                        <Option value="Yes">Yes</Option>
                                        <Option value="No">No</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={8} lg={8}>
                                <Form.Item name="d_c_fees" label="Doctor Consultation Fees" rules={[{ required: true }]}>
                                    <Select onChange={handleDoctorFeesChange}>
                                        <Option value="">SELECT</Option>
                                        <Option value="Yes">Yes</Option>
                                        <Option value="No">No</Option>
                                    </Select>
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

                        <Divider orientation="center" style={{ margin: '5px',borderColor:  'brown', color: 'brown'  }}>BASIC INFORMATION</Divider>

                        <Row gutter={[5, 5]}>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="title" label="Title" rules={[{ required: true }]}>
                                    <Select>
                                        <Option value="">SELECT</Option>
                                        <Option value="Mr.">Mr</Option>
                                        <Option value="Mrs.">Mrs</Option>
                                        <Option value="Miss.">Miss</Option>
                                        <Option value="Mast.">Mast</Option>
                                        <Option value="Baby.">Baby</Option>
                                        <Option value="Bro.">Bro</Option>
                                        <Option value="B/O.">B/O</Option>
                                        <Option value="Dr.">Dr</Option>
                                        <Option value="Sr.">Sr</Option>
                                        <Option value="Fr.">Fr</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="first_name" label="First Name" rules={[{ required: true }]}>
                                    <Input placeholder="Enter First Name" />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="middle_name" label="Middle Name">
                                    <Input placeholder="Enter Middle Name" />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="last_name" label="Last Name">
                                    <Input placeholder="Enter Last Name" />
                                </Form.Item>
                            </Col>
                            {/* </Row>

                        <Row gutter={10}> */}
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item
                                    name="mobile"
                                    label="Mobile Number"
                                    rules={[
                                        { pattern: /^[6-9][0-9]{9}$/, message: 'Invalid mobile number', required: true }
                                    ]}
                                >
                                    <Input placeholder="Enter Mobile Number" />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item
                                    name="alter_mobile"
                                    label="Alter Number"
                                    rules={[
                                        { pattern: /^[6-9][0-9]{9}$/, message: 'Invalid mobile number' }
                                    ]}
                                >
                                    <Input placeholder="Enter Alter Mobile Number" />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={24} xs={24} md={12} lg={12}>
                                <Row gutter={[5, 5]}>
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
                                    <Col span={12} sm={12} xs={12} md={8} lg={8}>
                                        <Form.Item name="dob" label="Date Of Birth" rules={[{ required: true, message: "Please select your Date of Birth!" }]}>
                                            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" onChange={(date, dateString) => calculateAge(date, dateString)} />
                                        </Form.Item>
                                    </Col>
                                    {/* </Row>

                        <Row gutter={16}> */}
                                    <Col span={12} sm={12} xs={12} md={8} lg={8}>
                                        <Form.Item label="Age" required>
                                            <Input.Group compact>
                                                <Form.Item
                                                    name="age"
                                                    noStyle
                                                    rules={[{ required: true }]}
                                                    initialValue="0"
                                                >
                                                    <InputNumber
                                                        placeholder="Y"
                                                        min={0}
                                                        onChange={() => convertDiffToDate('age')}
                                                        style={{ width: '33%' }}
                                                    />
                                                </Form.Item>
                                                <Form.Item
                                                    name="age_month"
                                                    noStyle
                                                    rules={[{ required: true }]}
                                                    initialValue="0"
                                                >
                                                    <InputNumber
                                                        placeholder="M"
                                                        min={0}
                                                        max={11}
                                                        onChange={() => convertDiffToDate('age_month')}
                                                        style={{ width: '33%' }}
                                                    />
                                                </Form.Item>
                                                <Form.Item
                                                    name="age_days"
                                                    noStyle
                                                    rules={[{ required: true }]}
                                                    initialValue="0"
                                                >
                                                    <InputNumber
                                                        placeholder="D"
                                                        min={0}
                                                        max={31}
                                                        onChange={() => convertDiffToDate('age_days')}
                                                        style={{ width: '33%' }}
                                                    />
                                                </Form.Item>
                                            </Input.Group>
                                        </Form.Item>
                                    </Col>
                                </Row>
                            </Col>
                        </Row>

                        <Row gutter={[5, 5]}>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item
                                    name="patient_category"
                                    label="Patient Category"
                                    rules={[{ required: true }]}
                                    //initialValue="2"
                                    initialValue="2"
                                >
                                    <Select onChange={handlePatientCategoryChange} showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        <Option value="2">OP</Option>
                                        {patientCategories.map(category => (
                                            <Option key={category.id} value={category.id}>
                                                {category.category_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item noStyle shouldUpdate>
                                    {({ getFieldValue }) =>
                                        getFieldValue('patient_category') == '5' ? (
                                            <Form.Item name="ip_ad_date" label="Admission Date" rules={[{ required: true }]}>
                                                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
                                            </Form.Item>
                                        ) : null
                                    }
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item noStyle shouldUpdate>
                                    {({ getFieldValue }) =>
                                        getFieldValue('patient_category') == '5' ? (
                                            <Form.Item name="ward_type" label="Ward Type">
                                                <Select onChange={handleWardTypeChange} showSearch optionFilterProp="children"
                                                    filterOption={(input, option) =>
                                                        option?.children?.toLowerCase().includes(input.toLowerCase())
                                                    }>
                                                    {wards.map(ward => (
                                                        <Option key={ward.bed_type} value={ward.bed_type}>
                                                            {ward.bed_type}
                                                        </Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>
                                        ) : null
                                    }
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item noStyle shouldUpdate>
                                    {({ getFieldValue }) =>
                                        getFieldValue('patient_category') == '5' ? (
                                            <Form.Item name="rooms_no" label="Room No">
                                                <Select showSearch optionFilterProp="children"
                                                    filterOption={(input, option) =>
                                                        option?.children?.toLowerCase().includes(input.toLowerCase())
                                                    }>
                                                    {rooms.map(room => (
                                                        <Option key={room.room_number} value={room.room_number}>
                                                            {room.room_number}
                                                        </Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>
                                        ) : null
                                    }
                                </Form.Item>
                            </Col>
                        </Row>

                        <Divider orientation="center" style={{margin: '5px',borderColor:  'brown', color: 'brown' }}>ADDITIONAL PATIENT INFORMATION</Divider>

                        <Row gutter={[5, 5]}>
                            <Col span={8} sm={24} xs={24} md={6} lg={6}>
                                <Form.Item name="Address" label="Address">
                                    <TextArea rows={1} placeholder="Enter Address" />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="area" label="Area">
                                    <Input placeholder="Enter Area" />
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="city" label="City" rules={[{ required: true }]} initialValue="CT0170">
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        <Option value="CT0170">COIMBATORE</Option>
                                        {cities.map(city => (
                                            <Option key={city.city_id} value={city.city_id}>
                                                {city.city_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="state" label="State" initialValue="ST0031">
                                    <Select showSearch
                                        placeholder="Select a state"
                                        optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        <Option value="ST0031">TAMILNADU</Option>
                                        {states.map(state => (
                                            <Option key={state.state_id} value={state.state_id}>
                                                {state.state_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            {/* </Row>

                        <Row gutter={16}> */}
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="country" label="Country" initialValue="CM0001">
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        <Option value="CM0001">INDIA</Option>
                                        {countries.map(country => (
                                            <Option key={country.country_id} value={country.country_id}>
                                                {country.country_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="blood_group" label="Blood Group">
                                    <Select>
                                        <Option value="">SELECT</Option>
                                        <Option value="A+">A+</Option>
                                        <Option value="A-">A-</Option>
                                        <Option value="B+">B+</Option>
                                        <Option value="B-">B-</Option>
                                        <Option value="AB+">AB+</Option>
                                        <Option value="AB-">AB-</Option>
                                        <Option value="O+">O+</Option>
                                        <Option value="O-">O-</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="rate_plan" label="Rate plan" rules={[{ required: true }]} initialValue="ORG0001">
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {/* <Option value="ORG0001">GENERAL</Option> */}
                                        {organizations.map(org => (
                                            <Option key={org.org_id} value={org.org_id}>
                                                {org.org_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="i_company" label="Insurance Available" rules={[{ required: true }]} initialValue="N">
                                    <Select>
                                        <Option value="N">NO</Option>
                                        <Option value="Y">YES</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                        </Row>

                        <Divider orientation="center"  style={{margin: '5px', borderColor:  'brown', color: 'brown' }}>VISIT INFORMATION</Divider>

                        <Row gutter={[5, 5]}>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="department" label="Department" rules={[{ required: true }]} initialValue="DEP0001">
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {departments.map(dept => (
                                            <Option key={dept.dep_id} value={dept.dep_id}>
                                                {dept.dep_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="c_doctor" label="Consulting Doctor" rules={[{ required: true }]} >
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        <Option value="">SELECT DOCTOR</Option>
                                        {doctors.map(doctor => (
                                            <Option key={doctor.doc_name} value={doctor.doc_name}>
                                                {doctor.doc_name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="c_type" label="Consultation Type" rules={[{ required: true }]} initialValue="1">
                                    <Select showSearch optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }>
                                        {consultationTypes.map(type => (
                                            <Option key={type.consultation_type_id} value={type.consultation_type_id}>
                                                {type.consultation_type}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8} sm={12} xs={12} md={6} lg={6}>
                                <Form.Item name="c_fees" label="Consultation Fees" initialValue="0">
                                    <Input readOnly />
                                </Form.Item>
                            </Col>
                        </Row>

                        <center>
                            <Form.Item name="bill" noStyle>
                                <Input type="hidden" />
                            </Form.Item>
                            <Form.Item name="save" noStyle>
                                <Input type="hidden" />
                            </Form.Item>
                            <Button
                                type="primary"
                                //htmlType="submit"
                                name="bill"
                                value="bill"
                                loading={loading}
                                onClick={() => onSubmitButtonClick("bill")}
                            >
                                Save & Generate Visit id
                            </Button>
                            <Button
                                type="default"
                                //htmlType="submit"
                                name="save"
                                value="save"
                                loading={loading}
                                style={{ marginLeft: 16 }}
                                onClick={() => onSubmitButtonClick("save")}
                            >
                                Save Only
                            </Button>
                        </center>
						<br />
                    </Form>
                </>
            )}

           <Row>
             <Col xs={0} md={24} sm={24} lg={24} xl={24}>
                   <h5 className="fw-bold mb-4 text-center"><span style={{ fontSize: '40px' }}>🩺</span> Last Registered Patient History</h5>
                   
                      <div className="table-responsive">
                        <Table striped bordered hover size="sm" className="mb-0">
                            <thead className="text-center" >
                            <tr>
                               {datalist.length > 0 &&
                                Object.keys(datalist[0]).map((key) => (
                                    <th key={key} style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>{key.replace(/_/g, ' ')}</th>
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
                </Col>
            </Row>

        </div>
    );
};

export default PatientRegistration;