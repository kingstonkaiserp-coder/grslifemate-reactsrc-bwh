import React, { useRef, useCallback, useEffect, useState } from 'react';
import {
  Form,
  Input,
  Button,
  Select,
  Space,
  Card,
  Row,
  Col,
  Typography,
  Divider,
  Table,
  Tag,
  Modal,
  Spin
} from 'antd';
import {
  SaveOutlined,
  EyeOutlined,
  ArrowLeftOutlined,
  UserOutlined,
  CalendarOutlined,
  IdcardOutlined,
  MedicineBoxOutlined,
  FileTextOutlined,
  ImportOutlined,
  DatabaseOutlined
} from '@ant-design/icons';
import Swal from 'sweetalert2';
import axios from 'axios';
import { BASE_URL, PUBLIC_URL, NODE_BASE_URL } from '../../App';
import { useLocation, useNavigate } from 'react-router-dom';
import moment from 'moment';
import { FaCirclePlus } from "react-icons/fa6";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';


const { Text } = Typography;
const { Option } = Select;

const COLORS = {
  PRIMARY: '#1890ff',
  SUCCESS: '#52c41a',
  WARNING: '#faad14',
  ERROR: '#f5222d',
  INFO_CARD: '#e6f7ff',
  TEST_CARD: '#fffbe6',
  HEADER: '#096dd9',
  DIVIDER: '#d9d9d9',
  PATIENT_CARD: '#f6ffed',
  DENGUE_CARD: '#fff2e8'
};

const CustomDatePicker = ({ value, onChange, ...props }) => {
  const selectedDate = value ? (moment.isMoment(value) ? value.toDate() : new Date(value)) : null;
  return (
    <DatePicker
      selected={selectedDate}
      onChange={(date) => onChange && onChange(date)}
      {...props}
    />
  );
};

const LabReportForm = () => {
  const [form] = Form.useForm();
  const location = useLocation();
  const navigate = useNavigate();

  const [loadingType, setLoadingType] = useState(null);

  const textareaRefs = useRef(new Map());;
  const {
    patient_info,
    visit_id,
    label_value,
    label,
    head_label,
    label_default_value,
    f_s_date1,
    f_s_date2
  } = location.state || {};

  const [lisModalVisible, setLisModalVisible] = useState(false);
  const [lisLoading, setLisLoading] = useState(false);
  const [lisData, setLisData] = useState([]);
  const [lisMappings, setLisMappings] = useState({});

  // Get all test items rendered on the page with their indices
  const getPageTestItems = () => {
    let globalIndex = 0;
    const items = [];
    (label || []).forEach((test, index) => {
      const testValues = (flattenedTestValues || []).filter(
        item => item.test_name1 === test.act_description && item.test_id === test.dig_id
      );
      testValues.forEach((testItem) => {
        items.push({
          index: globalIndex,
          labelId: testItem.test_label_id,
          labelName: testItem.test_label,
          testId: test.dig_id,
          testName: test.act_description
        });
        globalIndex++;
      });
    });
    return items;
  };

  const cleanString = (str) => {
    if (!str) return '';
    return str.toLowerCase().replace(/[^a-z0-9]/g, '');
  };

  const fetchLisResults = async (autoOpen = false) => {
    const isAuto = autoOpen === true;
    if (!patient_info || !patient_info[0]) {
      if (!isAuto) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Patient information is missing.'
        });
      }
      return;
    }
    const patientId = patient_info[0].patient_id;
    const patientFirstName = patient_info[0].first_name;

    setLisLoading(true);
    if (!isAuto) {
      setLisModalVisible(true);
    }
    try {
      //http://localhost:5000/nodeapp/api/lab/lab_lis_results?patient_id=12242&patient_name=Shankar
      const response = await axios.get(`http://localhost:5000/nodeapp/api/lab/lab_lis_results`, {
        params: {
          patient_id: patientId,
          patient_name: patientFirstName
        }
      });
      const mappedData = (response.data || []).filter(row => row.lis_test_code);
      setLisData(mappedData);

      // Auto-match LIS results with form fields
      const pageItems = getPageTestItems();
      const initialMappings = {};
      let hasTodayResult = false;
      const todayStr = moment().format('YYYY-MM-DD');

      (response.data || []).forEach(lisRow => {
        const testCode = lisRow.lis_test_code;
        const testName = lisRow.lis_test_name || lisRow.test_name;

        // Check if received_at date is today
        if (lisRow.received_at) {
          const receivedDate = moment(lisRow.received_at).format('YYYY-MM-DD');
          if (receivedDate === todayStr) {
            hasTodayResult = true;
          }
        }

        const cleanCode = cleanString(testCode);
        const cleanName = cleanString(testName);
        const cleanDeviceCode = cleanString(lisRow.test_code);

        // Find best match in pageItems
        const matchedItem = pageItems.find(pItem => {
          const cleanLabel = cleanString(pItem.labelName);
          const cleanTest = cleanString(pItem.testName);

          // 1. Check if lis_test_code matches labelName or testName
          if (cleanCode) {
            if (cleanLabel && (cleanLabel === cleanCode || cleanLabel.includes(cleanCode) || cleanCode.includes(cleanLabel))) return true;
            if (cleanTest && (cleanTest === cleanCode || cleanTest.includes(cleanCode) || cleanCode.includes(cleanTest))) return true;
          }

          // 2. Check if lis_test_name matches labelName or testName
          if (cleanName) {
            if (cleanLabel && (cleanLabel === cleanName || cleanLabel.includes(cleanName) || cleanName.includes(cleanLabel))) return true;
            if (cleanTest && (cleanTest === cleanName || cleanTest.includes(cleanName) || cleanName.includes(cleanTest))) return true;
          }

          // 3. Check if device test_code matches
          if (cleanDeviceCode) {
            if (cleanLabel && (cleanLabel === cleanDeviceCode || cleanLabel.includes(cleanDeviceCode) || cleanDeviceCode.includes(cleanLabel))) return true;
            if (cleanTest && (cleanTest === cleanDeviceCode || cleanTest.includes(cleanDeviceCode) || cleanDeviceCode.includes(cleanTest))) return true;
          }

          // 4. Special acronym match (e.g. 'alp' matches 'alkaline phosphatase')
          if (cleanCode && cleanCode.length >= 2 && pItem.labelName) {
            const acronym = pItem.labelName.toLowerCase().split(/[^a-z0-9]+/).map(w => w[0]).join('');
            if (cleanString(acronym) === cleanCode) {
              return true;
            }
          }

          return false;
        });

        if (matchedItem) {
          initialMappings[lisRow.id] = matchedItem.index;
        }
      });
      setLisMappings(initialMappings);

      if (isAuto && hasTodayResult) {
        setLisModalVisible(true);
      }
    } catch (err) {
      console.error("Error fetching LIS results:", err);
      if (!isAuto) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to fetch LIS report data.'
        });
      }
    } finally {
      setLisLoading(false);
    }
  };

  const handleMappingChange = (lisRowId, pageIndex) => {
    setLisMappings(prev => ({
      ...prev,
      [lisRowId]: pageIndex === undefined ? null : pageIndex
    }));
  };

  const importRowValue = (lisRow) => {
    const targetIndex = lisMappings[lisRow.id];
    if (targetIndex === undefined || targetIndex === null) {
      Swal.fire({
        icon: 'warning',
        title: 'No matched field',
        text: 'Please select a form field to import this value into.'
      });
      return;
    }
    const formattedVal = formatLisValue(lisRow.result_value);
    form.setFieldValue(['custom_value', targetIndex], formattedVal);
    Swal.fire({
      icon: 'success',
      title: 'Imported',
      text: `Value "${formattedVal}" imported successfully.`,
      timer: 1500,
      showConfirmButton: false
    });
  };

  const importAllMatches = () => {
    let importCount = 0;
    lisData.forEach(lisRow => {
      const targetIndex = lisMappings[lisRow.id];
      if (targetIndex !== undefined && targetIndex !== null) {
        form.setFieldValue(['custom_value', targetIndex], lisRow.result_value);
        importCount++;
      }
    });

    if (importCount > 0) {
      Swal.fire({
        icon: 'success',
        title: 'Import Complete',
        text: `Successfully imported ${importCount} values to the form.`
      });
      setLisModalVisible(false);
    } else {
      Swal.fire({
        icon: 'info',
        title: 'No Matches',
        text: 'No matched test values were found or selected.'
      });
    }
  };

  const getGroupedLisData = () => {
    const groups = {};
    lisData.forEach(row => {
      const groupKey = row.raw_astm || `standalone-${row.id}`;
      if (!groups[groupKey]) {
        groups[groupKey] = {
          key: groupKey,
          patientId: row.patient_id,
          patientName: row.patient_name,
          receivedAt: row.received_at,
          resultTime: row.result_time,
          items: []
        };
      }
      groups[groupKey].items.push(row);
    });
    return Object.values(groups);
  };

  const importGroupMatches = (items) => {
    let importCount = 0;
    items.forEach(lisRow => {
      const targetIndex = lisMappings[lisRow.id];
      if (targetIndex !== undefined && targetIndex !== null) {
        form.setFieldValue(['custom_value', targetIndex], formatLisValue(lisRow.result_value));
        importCount++;
      }
    });

    if (importCount > 0) {
      Swal.fire({
        icon: 'success',
        title: 'Group Import Complete',
        text: `Successfully imported ${importCount} values from this group.`,
        timer: 1500,
        showConfirmButton: false
      });
    } else {
      Swal.fire({
        icon: 'info',
        title: 'No Matches',
        text: 'Please select form fields for the tests in this group to import them.'
      });
    }
  };

  const formatLisValue = (val) => {
    if (val === undefined || val === null || val === '') return '';
    const num = Number(val);
    if (!isNaN(num) && val.toString().includes('.')) {
      return num.toFixed(2);
    }
    return val;
  };

  const username = localStorage.getItem('name');

  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = moment(dateString);
    return date.isValid() ? date : null;
  };

  useEffect(() => {
    const firstRef = textareaRefs.current.get(0);
    if (firstRef) firstRef.focus();
  }, []);

  useEffect(() => {
    if (patient_info && patient_info[0]) {
      fetchLisResults(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient_info]);

  let globalTextareaIndex = 0;


  const handleKeyDown = useCallback((currentIndex, e) => {
    // e.key === 'Enter' ||
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextRef = textareaRefs.current.get(currentIndex + 1);
      if (nextRef) {
        nextRef.focus();
        nextRef.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevRef = textareaRefs.current.get(currentIndex - 1);
      if (prevRef) {
        prevRef.focus();
        prevRef.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, []);


  //const flattenedTestValues = label_value.flat();
  const flattenedTestValues = (label_value || []).flat();

  const handleSubmit = (values) => {
    console.log('Form values:', values);

    try {

      const data = {
        ...values,
        c_date: values.c_date ? moment(values.c_date).format('YYYY-MM-DD HH:mm:ss') : null,
        r_date: values.r_date ? moment(values.r_date).format('YYYY-MM-DD HH:mm:ss') : null,
        username,
      }
      axios.post(BASE_URL + '/lab_report_store_new', data)
        .then((res) => {
          const response = res.data;

          if (response.data === 'Preview') {
            // Open Preview in same tab
            window.open(`${PUBLIC_URL}/total_lab_print_preview/${response.report_id_preview}/${response.report_id_preview2}`, '_blank');
          } else if (response.data === 'Report') {
            // Open Report in new tab
            window.open(`${PUBLIC_URL}/total_lab_print/${response.report_id}`, '_blank');
            navigate(-1); // Go back to previous page
          } else {
            console.log('Unexpected response:', response);
          }
        })
        .catch((error) => {
          console.error('Error submitting form:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error?.response?.data?.message || 'An error occurred while submitting the form.',
          });
        }).finally(() => {
          setLoadingType(null);
        });

    } catch (error) {
      console.error('Error submitting form:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.message || 'An error occurred while submitting the form.',
      });
    }


  }

  const dengueComments = [
    { key: '1', slNo: 1, ns1: '+', igm: '-', igg: '-', value: 'Primary Dengue' },
    { key: '2', slNo: 2, ns1: '+', igm: '+', igg: '-', value: 'Primary Dengue' },
    { key: '3', slNo: 3, ns1: '-', igm: '+', igg: '-', value: 'Primary Dengue' },
    { key: '4', slNo: 4, ns1: '+', igm: '-', igg: '+', value: 'Secondary Dengue' },
    { key: '5', slNo: 5, ns1: '+', igm: '+', igg: '+', value: 'Secondary Dengue' },
    {
      key: '6',
      slNo: 6,
      ns1: '-',
      igm: '+',
      igg: '+',
      value: 'Primary Dengue, if [IgM>IgG]\nSecondary Dengue, if [IgG>IgM]'
    },
    { key: '7', slNo: 7, ns1: '-', igm: '-', igg: '+', value: 'Secondary Dengue' }
  ];

  const dengueColumns = [
    {
      title: 'Sl No',
      dataIndex: 'slNo',
      key: 'slNo',
      render: (text) => <Text strong style={{ color: COLORS.PRIMARY }}>{text}</Text>
    },
    {
      title: 'NS1',
      dataIndex: 'ns1',
      key: 'ns1',
      render: (text) => <Text style={{ color: text === '+' ? COLORS.ERROR : COLORS.SUCCESS }}>{text}</Text>
    },
    {
      title: 'IgM',
      dataIndex: 'igm',
      key: 'igm',
      render: (text) => <Text style={{ color: text === '+' ? COLORS.ERROR : COLORS.SUCCESS }}>{text}</Text>
    },
    {
      title: 'IgG',
      dataIndex: 'igg',
      key: 'igg',
      render: (text) => <Text style={{ color: text === '+' ? COLORS.ERROR : COLORS.SUCCESS }}>{text}</Text>
    },
    {
      title: 'Value',
      dataIndex: 'value',
      key: 'value',
      render: (text) => <pre style={{ margin: 0, color: COLORS.HEADER }}>{text}</pre>
    }
  ];

  const StatusTag = ({ status }) => {
    let color, icon;
    switch (status) {
      case 'low':
        color = COLORS.WARNING;
        icon = '🟡';
        break;
      case 'medium':
        color = COLORS.WARNING;
        icon = '🟡';
        break;
      case 'high':
        color = COLORS.ERROR;
        icon = '🔴';
        break;
      default:
        color = COLORS.SUCCESS;
        icon = '🟢';
    }
    return <Tag color={color}>{icon} {status.toUpperCase()}</Tag>;
  };

  const onSubmitButtonClick = (value) => {

    setLoadingType(value);
    if (value == 'submit') {
      form.setFieldsValue({ submit: value, preview: '' });
    } else {
      form.setFieldsValue({ submit: '', preview: value });
    }
    form.submit();
  };

  const pageItems = getPageTestItems();

  const lisColumns = [
    {
      title: 'Patient ID',
      dataIndex: 'patient_id',
      key: 'patient_id',
      render: (val) => <span style={{ fontWeight: 'bold' }}>{val}</span>
    },
    {
      title: 'Patient Name',
      dataIndex: 'patient_name',
      key: 'patient_name',
      render: (val) => <span>{val}</span>
    },
    {
      title: 'LIS Test Name',
      key: 'test_name',
      render: (record) => (
        <div>
          <span style={{ fontWeight: 'bold' }}>{record.lis_test_name || record.test_name}</span>
          {record.test_code && (
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Code: {record.test_code}</div>
          )}
        </div>
      )
    },
    {
      title: 'LIS Value',
      dataIndex: 'result_value',
      key: 'result_value',
      render: (val) => <span style={{ fontWeight: 'bold', fontSize: '16px', color: '#1890ff' }}>{formatLisValue(val)}</span>
    },
    {
      title: 'Unit',
      dataIndex: 'units',
      key: 'units'
    },
    {
      title: 'Result Date/Time',
      dataIndex: 'received_at',
      key: 'received_at',
      render: (val) => val ? moment(val).format('DD-MM-YYYY hh:mm A') : ''
    },
    {
      title: 'Import To Form Field',
      key: 'import_to',
      width: 300,
      render: (record) => (
        <Select
          placeholder="Select field to import"
          style={{ width: '100%' }}
          allowClear
          value={lisMappings[record.id]}
          onChange={(value) => handleMappingChange(record.id, value)}
        >
          {pageItems.map(pItem => (
            <Option key={pItem.index} value={pItem.index}>
              {pItem.testName} - {pItem.labelName}
            </Option>
          ))}
        </Select>
      )
    },
    {
      title: 'Action',
      key: 'action',
      render: (record) => (
        <Button
          type="primary"
          icon={<ImportOutlined />}
          size="small"
          style={{ backgroundColor: COLORS.PRIMARY, borderColor: COLORS.PRIMARY }}
          onClick={() => importRowValue(record)}
        >
          Import
        </Button>
      )
    }
  ];

  return (
    <div style={{ padding: 0, background: '#f0f2f5' }}>
      <Card
        title="PATIENT INFORMATION"
        extra={
          <Button
            type="primary"
            icon={<DatabaseOutlined />}
            style={{
              backgroundColor: '#52c41a',
              borderColor: '#52c41a',
              fontWeight: 'bold',
              borderRadius: '4px'
            }}
            onClick={fetchLisResults}
          >
            Lab Report
          </Button>
        }
        headStyle={{
          //background: '#d90909ff',
          color: 'aliceblue',
          fontSize: '16px',
          fontWeight: 'bold',
          backgroundImage: 'linear-gradient(to left,rgb(7, 0, 138), rgb(7, 0, 138))',
        }}
        bodyStyle={{ padding: 24, background: '#ffffffff' }}
        style={{ marginBottom: 10 }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Space>
              <UserOutlined />
              <Text strong style={{ fontSize: '18px', fontWeight: 'bold' }}>Patient Name: </Text>
              <Text style={{ fontSize: '15px', fontWeight: '400' }}>{patient_info[0]?.title} {patient_info[0]?.first_name}</Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space>
              <CalendarOutlined />
              <Text strong style={{ fontSize: '18px', fontWeight: 'bold' }}>Report Date: </Text>
              <Text style={{ fontSize: '15px', fontWeight: '400' }}>{new Date().toLocaleDateString()}</Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space>
              <UserOutlined />
              <Text strong style={{ fontSize: '18px', fontWeight: 'bold' }}>Age/Sex: </Text>
              <Text style={{ fontSize: '15px', fontWeight: '400' }}>{patient_info[0]?.age}/{patient_info[0]?.gender}</Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space>
              <IdcardOutlined />
              <Text strong style={{ fontSize: '18px', fontWeight: 'bold' }}>Patient ID: </Text>
              <Text ><span style={{ backgroundColor: 'blue', color: 'white', padding: 4, fontSize: 14, borderRadius: 5 }}>{patient_info[0]?.patient_id}</span></Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space>
              <FileTextOutlined />
              <Text strong style={{ fontSize: '18px', fontWeight: 'bold' }}>Visit No: </Text>
              <Text><span style={{ backgroundColor: 'red', color: 'white', padding: 4, fontSize: 14, borderRadius: 5 }} strong>{visit_id}</span></Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space>
              <MedicineBoxOutlined />
              <Text strong style={{ fontSize: '18px', fontWeight: 'bold' }}>Doctor: </Text>
              <Text style={{ fontSize: '15px', fontWeight: '400' }}>{patient_info[0]?.cosulting_doctor}</Text>
            </Space>
          </Col>
        </Row>
      </Card>

      <Form
        form={form}
        onFinish={handleSubmit}
        initialValues={{
          patient_id: patient_info[0]?.patient_id,
          visit_id: visit_id,
          c_date: formatDate(f_s_date1),
          r_date: moment()
        }}
      >
        <Form.Item name="patient_id" noStyle>
          <Input type="hidden" value={patient_info[0]?.patient_id} />
        </Form.Item>
        <Form.Item name="visit_id" noStyle>
          <Input type="hidden" value={visit_id} />
        </Form.Item>
        <Card
          // title="LABORATORY TEST REPORT"
          headStyle={{
            backgroundColor: 'linear-gradient(to left,rgb(7, 0, 138), rgb(7, 0, 138))',
            color: 'white',
            fontSize: '16px',
            fontWeight: 'bold'
          }}
          bodyStyle={{ padding: 24 }}
          style={{ marginBottom: 24 }}
        >

          <Row
            gutter={16}
            style={{
              // backgroundColor: 'linear-gradient(to left,rgb(7, 0, 138), rgb(7, 0, 138))',
              backgroundImage: 'linear-gradient(to left,rgb(7, 0, 138), rgb(7, 0, 138))',
              color: 'white',
              padding: '12px',
              borderRadius: 4,
              marginBottom: 0,
            }}
            align="middle"
          >
            <Col xs={24} md={4}><Text strong style={{ color: 'white' }}>Diagnostic Test Name</Text></Col>
            <Col xs={24} md={4}><Text strong style={{ color: 'white' }}>Results</Text></Col>
            <Col xs={24} md={4}><Text strong style={{ color: 'white' }}>Default Value</Text></Col>
            <Col xs={24} md={2}><Text strong style={{ color: 'white' }}>Units</Text></Col>
            <Col xs={24} md={3}><Text strong style={{ color: 'white' }}>Type</Text></Col>
            <Col xs={24} md={5}><Text strong style={{ color: 'white' }}>Reference Range</Text></Col>
            <Col xs={24} md={2}><Text strong style={{ color: 'white' }}>Last Test</Text></Col>
          </Row>

          {/* Display tests sequentially without grouping */}
          {label.map((test, index) => {
            const currentHeadLabel = head_label[index] || test.main_label;
            const testValues = flattenedTestValues.filter(
              item => item.test_name1 === test.act_description && item.test_id === test.dig_id
            );

            return (
              <React.Fragment key={`${test.dig_id}-${index}`}>
                {index === 0 || head_label[index] !== head_label[index - 1] ? (
                  <Divider
                    orientation="left"
                    style={{
                      color: COLORS.PRIMARY,
                      borderColor: COLORS.PRIMARY,
                      fontWeight: 'bold',
                    }}
                  >
                    {currentHeadLabel}
                  </Divider>
                ) : null}

                <Row style={{ marginBottom: 8 }}>
                  <Col span={24}>
                    <Text strong style={{ fontSize: 17, fontWeight: 'bold' }}>
                      {test.act_description}
                    </Text>
                  </Col>
                </Row>

                {testValues.map((testItem, tabindex) => {
                  const currentIndex = globalTextareaIndex++;

                  return (
                    <Row
                      key={testItem.test_label_id}
                      gutter={[16, 10]}
                      align="middle"
                      style={{
                        backgroundColor: 'white',
                        padding: '12px',
                        borderRadius: 0,
                        marginBottom: 0,
                        boxShadow: '0 1px 2px rgba(0,0,0,0.3)'
                      }}
                    >
                      <Col xs={24} md={4}>
                        <Form.Item name={['main_label', currentIndex]} initialValue={test.dig_id} noStyle>
                          <Input type="hidden" />
                        </Form.Item>
                        <Form.Item name={['charge_id', currentIndex]} initialValue={test.lab_id} noStyle>
                          <Input type="hidden" />
                        </Form.Item>
                        <Form.Item name={['label_id', currentIndex]} initialValue={testItem.test_label_id} noStyle>
                          <Input type="hidden" />
                        </Form.Item>
                        <Form.Item name={['labels', currentIndex]} initialValue={testItem.test_label} noStyle>
                          <Input type="hidden" />
                        </Form.Item>
                        <Text style={{ fontSize: '15px' }}>
                          {testItem.test_label}
                        </Text>
                      </Col>

                      <Col xs={24} md={4}>
                        <Form.Item name={['custom_value', currentIndex]} style={{ marginBottom: 0 }}>
                          <textarea
                            rows={1}
                            ref={(el) => {
                              if (el) {
                                textareaRefs.current.set(currentIndex, el);
                              } else {
                                textareaRefs.current.delete(currentIndex);
                              }
                            }}
                            onKeyDown={(e) => handleKeyDown(currentIndex, e)}
                            tabIndex={currentIndex}
                          />
                        </Form.Item>
                      </Col>

                      <Col xs={24} md={4}>
                        <Form.Item name={['default', currentIndex]} initialValue="" style={{ marginBottom: 0 }}>
                          <Select
                            style={{ width: '80%' }}
                            onChange={(value) => {
                              if (value) {
                                const currentVal = form.getFieldValue(['custom_value', currentIndex]) || '';
                                const newVal = currentVal
                                  ? (/\s$/.test(currentVal) ? `${currentVal}${value}` : `${currentVal} ${value}`)
                                  : value;
                                form.setFieldValue(['custom_value', currentIndex], newVal);
                                form.setFieldValue(['default', currentIndex], '');
                              }
                            }}
                            placeholder="SELECT DEFAULT"
                          >
                            <Option value=''>SELECT DEFAULT</Option>
                            {label_default_value
                              ?.filter(defaultItem => defaultItem.test_label_id === testItem.test_label_id)
                              ?.map((defaultItem, idx) => (
                                <Option key={idx} value={defaultItem.default_value}>
                                  {defaultItem.default_value}
                                </Option>
                              ))}
                          </Select>
                        </Form.Item>
                      </Col>

                      <Col xs={24} md={2}>
                        <Form.Item name={['units', currentIndex]} initialValue={testItem.units} noStyle style={{ marginBottom: 0 }}>
                          <Text style={{ fontSize: '15px' }}>
                            {testItem.units}
                          </Text>
                          <Input type="hidden" />
                        </Form.Item>

                      </Col>

                      <Col xs={24} md={3}>
                        <Form.Item name={['test_type', currentIndex]} initialValue='normal' noStyle style={{ marginBottom: 0 }}>
                          <Select defaultValue="normal" style={{ width: '100%' }}>
                            <Option value="normal"><StatusTag status="normal" /></Option>
                            <Option value="low"><StatusTag status="low" /></Option>
                            {/* <Option value="medium"><StatusTag status="medium" /></Option> */}
                            <Option value="high"><StatusTag status="high" /></Option>
                          </Select>
                        </Form.Item>
                      </Col>

                      <Col xs={24} md={6}>
                        <pre style={{
                          whiteSpace: 'pre-wrap',
                          margin: 0,
                          backgroundColor: COLORS.INFO_CARD,
                          padding: '8px',
                          borderRadius: 4,
                          fontSize: '14px',
                          fontWeight: '600',
                        }}>
                          {testItem.reference_range}
                        </pre>

                        <Form.Item name={['ref_range', currentIndex]} initialValue={testItem.reference_range} noStyle>
                          <Input type="hidden" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={1}>
                        <a href={`${PUBLIC_URL}/lab_old_data_view/${patient_info[0]?.patient_id}/${testItem.test_label}`} target="_blank">
                          <FaCirclePlus size={18} color='green' />
                        </a>
                      </Col>
                    </Row>
                  );
                })}
              </React.Fragment>
            );
          })}

          {label.some(test => test.act_description === 'DENGUE(Elisa)') && (
            <Card
              title="Dengue Test Comments"
              style={{ marginTop: 24 }}
              headStyle={{
                backgroundColor: COLORS.WARNING,
                color: 'white',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              <Table
                columns={dengueColumns}
                dataSource={dengueComments}
                pagination={false}
                size="small"
                bordered
              />
            </Card>
          )}

          <Divider
            orientation="left"
            style={{
              color: COLORS.PRIMARY,
              borderColor: COLORS.DIVIDER,
              fontWeight: 'bold'
            }}
          >
            REPORT INFORMATION
          </Divider>

          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Sample Collected Date/Time"
                name="c_date"
                rules={[{ required: true, message: 'Please select report date' }]}
              >
                <CustomDatePicker
                  className="form-control"
                  timeInputLabel="Time:"
                  // showTimeSelect
                  dateFormat="dd/MM/yyyy h:mm aa"
                  placeholderText="Select a date"
                  showTimeInput
                />
              </Form.Item>

            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Report Date/Time"
                name="r_date"
                rules={[{ required: true, message: 'Please select report date' }]}
              >
                <CustomDatePicker
                  className="form-control"
                  timeInputLabel="Time:"
                  // showTimeSelect
                  dateFormat="dd/MM/yyyy h:mm aa"
                  placeholderText="Select a date"
                  showTimeInput
                />
              </Form.Item>
            </Col>
          </Row>
          <Row justify="center" style={{ marginBottom: 16 }}>
            <Form.Item name="submit" noStyle>
              <Input type="hidden" />
            </Form.Item>
            <Form.Item name="preview" noStyle>
              <Input type="hidden" />
            </Form.Item>

            <Space size="large">
              <Button
                type="primary"
                name="submit"
                value="submit"
                icon={<SaveOutlined />}
                size="large"
                loading={loadingType === 'submit'}
                style={{
                  backgroundColor: COLORS.SUCCESS,
                  borderColor: COLORS.SUCCESS,
                  fontWeight: 'bold',
                }}
                onClick={() => onSubmitButtonClick('submit')}
              >
                Submit
              </Button>

              <Button
                name="preview"
                value="preview"
                type="primary"
                icon={<EyeOutlined />}
                size="large"
                loading={loadingType === 'preview'}
                style={{
                  backgroundColor: COLORS.PRIMARY,
                  borderColor: COLORS.PRIMARY,
                  fontWeight: 'bold',
                }}
                onClick={() => onSubmitButtonClick('preview')}
              >
                Preview Report
              </Button>
              <Button
                type="primary"
                icon={<ArrowLeftOutlined />}
                size="large"
                onClick={() => window.history.back()}
                danger
                style={{
                  fontWeight: 'bold'
                }}
              >
                Back
              </Button>
            </Space>
          </Row>
        </Card>
      </Form>

      <Modal
        title={
          <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#07008a' }}>
            <DatabaseOutlined style={{ marginRight: '8px' }} />
            Laboratory Test Report
          </span>
        }
        open={lisModalVisible}
        onCancel={() => setLisModalVisible(false)}
        width={950}
        footer={[
          <Button key="close" onClick={() => setLisModalVisible(false)}>
            Close
          </Button>
        ]}
      >
        {lisLoading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin size="large" tip="Loading LIS results..." />
          </div>
        ) : (
          <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '5px' }}>
            {getGroupedLisData().length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: '#8c8c8c' }}>
                No LIS results found for this patient.
              </div>
            ) : (
              getGroupedLisData().map((group) => {
                const groupColumns = lisColumns.filter(
                  col => col.key !== 'patient_id' && col.key !== 'patient_name' && col.key !== 'received_at'
                );

                return (
                  <Card
                    key={group.key}
                    size="small"
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                        <span>
                          <strong style={{ color: '#07008a' }}>Patient: </strong> {group.patientName || 'N/A'} (ID: {group.patientId || 'N/A'})
                          <span style={{ marginLeft: '15px', color: '#8c8c8c', fontSize: '13px' }}>
                            Received: {group.receivedAt ? moment(group.receivedAt).format('DD-MM-YYYY hh:mm A') : ''}
                          </span>
                        </span>
                        {group.items.length > 1 && (
                          <Button
                            type="primary"
                            icon={<ImportOutlined />}
                            size="small"
                            style={{ backgroundColor: COLORS.SUCCESS, borderColor: COLORS.SUCCESS, fontWeight: 'bold' }}
                            onClick={() => importGroupMatches(group.items)}
                          >
                            Import Group Matches
                          </Button>
                        )}
                      </div>
                    }
                    style={{ marginBottom: '15px', border: '1px solid #d9d9d9', borderRadius: '6px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
                  >
                    <Table
                      columns={groupColumns}
                      dataSource={group.items}
                      rowKey="id"
                      pagination={false}
                      bordered
                      size="middle"
                    />
                  </Card>
                );
              })
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LabReportForm;