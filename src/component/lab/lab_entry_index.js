import React, { useRef, useCallback , useEffect , useState} from 'react';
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
  Tag 
} from 'antd';
import { 
  SaveOutlined, 
  EyeOutlined, 
  ArrowLeftOutlined,
  UserOutlined,
  CalendarOutlined,
  IdcardOutlined,
  MedicineBoxOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import Swal from 'sweetalert2';
import axios from 'axios';
import { BASE_URL, PUBLIC_URL } from '../../App';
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

  let globalTextareaIndex = 0;

      // const handleKeyDown = useCallback((currentIndex, e) => {
      //     if (e.key === 'Enter') {
      //       e.preventDefault();

      //       const nextIndex = currentIndex + 1;
      //       const nextRef = textareaRefs.current.get(nextIndex); // Get from Map

      //       if (nextRef) {
      //         nextRef.focus();
      //       } else {
      //         console.warn(`No TextArea at index ${nextIndex}`);
      //         console.log('Current Textarea Refs:', textareaRefs.current);
      //       }
      //     }
      //   }, []);

        
const handleKeyDown = useCallback((currentIndex, e) => {
  if (e.key === 'Enter' || e.key === 'ArrowDown') {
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
      }).finally(() =>{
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
    switch(status) {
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

  return (
    <div style={{ padding: 0, background: '#f0f2f5' }}>
      <Card 
        title="PATIENT INFORMATION"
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
              <Text style={{ fontSize: '15px', fontWeight: '400'}}>{patient_info[0]?.title} {patient_info[0]?.first_name}</Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space>
              <CalendarOutlined />
              <Text strong style={{ fontSize: '18px', fontWeight: 'bold' }}>Report Date: </Text>
              <Text style={{ fontSize: '15px', fontWeight: '400'}}>{new Date().toLocaleDateString()}</Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space>
              <UserOutlined />
              <Text strong style={{ fontSize: '18px', fontWeight: 'bold' }}>Age/Sex: </Text>
              <Text style={{ fontSize: '15px', fontWeight: '400'}}>{patient_info[0]?.age}/{patient_info[0]?.gender}</Text>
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
              <Text style={{ fontSize: '15px', fontWeight: '400'}}>{patient_info[0]?.cosulting_doctor}</Text>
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
          r_date: formatDate(f_s_date2)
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
                  const fieldName = `test_${test.dig_id}_${testItem.test_label_id}`;
                   const currentIndex = globalTextareaIndex++;

                  return (
                    <Row 
                      key={testItem.test_label_id} 
                      gutter={[16,10]}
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
                          <Input type="hidden"/>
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
                          onChange={(value) => form.setFieldsValue({ [fieldName]: value })}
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
                        <Form.Item name={['test_type', currentIndex]}  initialValue='normal' noStyle style={{ marginBottom: 0 }}>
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
                           <a href={`${PUBLIC_URL}/lab_old_data_view/${patient_info[0]?.patient_id}/${testItem.test_label}`}  target="_blank">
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
                      getValueProps={(value) => ({
                        selected: value ? new Date(value) : null,
                      })}
                    >
                      <DatePicker
                        onChange={(date) => form.setFieldsValue({ c_date: date })}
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
                  getValueProps={(value) => ({
                    selected: value ? new Date(value) : null,
                  })}
                >
                  <DatePicker
                    onChange={(date) => form.setFieldsValue({ r_date: date })}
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
    </div>
  );
};

export default LabReportForm;