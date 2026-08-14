import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Typography, DatePicker, TimePicker, Table, Modal, Row, Col } from 'antd';
import { Backdrop, CircularProgress } from '@mui/material';
import axios from 'axios';
import moment from 'moment';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { TextArea } = Input;

export default function CashHandOver() {
    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = useState(false);
    const [denominations, setDenominations] = useState({
        twoThousand: 0,
        fiveHundred: 0,
        twoHundred: 0,
        hundred: 0,
        fifty: 0,
        twenty: 0,
        ten: 0,
        five: 0,
        two: 0,
        one: 0,
    });

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');
    const UserName = localStorage.getItem('UserName');

    const [InputDetails, setInputDetails] = useState({ Amount: null, Date: null, Time: null, RecipientName: null, PayerName: (UserName || '-').toLocaleUpperCase(), Description: null });
    const [isModalVisible, setIsModalVisible] = useState(false);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        setInputDetails({ Amount: null, Date: null, Time: null, RecipientName: null, PayerName: (UserName || '-').toLocaleUpperCase(), Description: null });
    }, []);

    useEffect(() => {
        if (isModalVisible === false) {
            setDenominations({
                twoThousand: 0,
                fiveHundred: 0,
                twoHundred: 0,
                hundred: 0,
                fifty: 0,
                twenty: 0,
                ten: 0,
                five: 0,
                two: 0,
                one: 0,
            });
        }
    }, [isModalVisible]);


    const denomData = [
        { denom: '2000', key: 'twoThousand' },
        { denom: '500', key: 'fiveHundred' },
        { denom: '200', key: 'twoHundred' },
        { denom: '100', key: 'hundred' },
        { denom: '50', key: 'fifty' },
        { denom: '20', key: 'twenty' },
        { denom: '10', key: 'ten' },
        { denom: '5', key: 'five' },
        { denom: '2', key: 'two' },
        { denom: '1', key: 'one' },
    ];

    const handleDenominationChange = (value, key) => {
        setDenominations(prev => ({ ...prev, [key]: value }));
    };

    const calculateTotal = () => {
        const totalAmount = (
            denominations.twoThousand * 2000 +
            denominations.fiveHundred * 500 +
            denominations.twoHundred * 200 +
            denominations.hundred * 100 +
            denominations.fifty * 50 +
            denominations.twenty * 20 +
            denominations.ten * 10 +
            denominations.five * 5 +
            denominations.two * 2 +
            denominations.one * 1
        );
        return totalAmount;
    };
    const total = calculateTotal();

    const columns = [
        {
            title: 'Denominations',
            dataIndex: 'denom',
            key: 'denom',
            render: (text) => <Text strong>{text}</Text>,
        },
        {
            title: 'Quantity',
            dataIndex: 'quantity',
            key: 'quantity',
            render: (text, record) => (
                <Input
                    size="small"
                    type="number"
                    value={denominations[record.key]}
                    onChange={(e) => handleDenominationChange(Number(e.target.value), record.key)}
                    placeholder={`Enter ${record.denom}`}
                    style={{ width: '100%' }}
                />
            ),
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
            render: (text, record) => (
                <span>{denominations[record.key] * parseInt(record.denom)}</span>
            ),
        },
    ];

    const DenominationBTNClick = () => {
        if (!InputDetails.Amount || InputDetails.Amount <= 0) {
            AlertMsg("info", "Enter a valid amount.!", 2);
            return false;
        } else if (!InputDetails.Date) {
            AlertMsg("info", "Enter the Date.!", 2);
            return false;
        } else if (!InputDetails.Time) {
            AlertMsg("info", "Enter the Time.!", 2);
            return false;
        } else if (!InputDetails.RecipientName) {
            AlertMsg("info", "Enter the Recipient Name.!", 2);
            return false;
        } else if (!InputDetails.PayerName) {
            AlertMsg("info", "Enter the Payer Name.!", 2);
            return false;
        } else {
            setIsModalVisible(true);
        }
    }

    const handleSubmit = async () => {
        setSpinning(true);

        if (!InputDetails.Amount || InputDetails.Amount <= 0) {
            AlertMsg("warning", "Please enter a valid amount", 2);
            setSpinning(false);
            return false;
        }

        if (Math.round(InputDetails.Amount) !== Math.round(total)) {
            AlertMsg("warning", "The total amount of denominations does not match the entered amount.", 2);
            setSpinning(false);
            return false;
        }

        const data = {
            Amount: InputDetails.Amount,
            Date: InputDetails.Date,
            Time: InputDetails.Time,
            RecipientName: InputDetails.RecipientName,
            PayerName: InputDetails.PayerName,
            Description: InputDetails.Description,
            denominations,
            total,
            UserID: UserID,
            type: "CashHandOverEntry"
        };

        axios.post(BASE_URL + '/SettlementEntryApi', data)
            .then(response => {
                AlertMsg("success", response.data.message, 2);
                setIsModalVisible(false);
                setInputDetails({ Amount: null, Date: null, Time: null, RecipientName: null, PayerName: (UserName || '-').toLocaleUpperCase(), Description: null });
                setDenominations({
                    twoThousand: 0,
                    fiveHundred: 0,
                    twoHundred: 0,
                    hundred: 0,
                    fifty: 0,
                    twenty: 0,
                    ten: 0,
                    five: 0,
                    two: 0,
                    one: 0,
                });

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>

            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}><b><h6>Cash HandOver Entry</h6></b></Divider>

                <Row gutter={[16, 16]}>
                    <Col span={24}>
                        <Row gutter={[16, 16]}>
                            <Col span={8}>
                                <Text><b>Amount <span className="text-danger">*</span></b></Text>
                                <Input
                                    placeholder="Amount"
                                    allowClear
                                    type="number"
                                    value={InputDetails.Amount}
                                    onChange={(e) => setInputDetails({ ...InputDetails, Amount: e.target.value })}
                                    style={{ width: '100%' }}
                                />
                            </Col>

                            <Col span={8}>
                                <Text><b>Date <span className="text-danger">*</span></b></Text>
                                <DatePicker
                                    format="YYYY-MM-DD"
                                    style={{ width: '100%' }}
                                    value={InputDetails.Date ? moment(InputDetails.Date, 'YYYY-MM-DD') : null}
                                    onChange={(date) => setInputDetails({ ...InputDetails, Date: date ? date.format('YYYY-MM-DD') : null, })}
                                    placeholder="Select Date"
                                />
                            </Col>
                            <Col span={8}>
                                <Text><b>Time <span className="text-danger">*</span></b></Text>
                                <TimePicker
                                    format="HH:mm:ss"
                                    style={{ width: '100%' }}
                                    value={InputDetails.Time ? moment(InputDetails.Time, 'HH:mm:ss') : null}
                                    onChange={(time) => setInputDetails({ ...InputDetails, Time: time ? time.format('HH:mm:ss') : null, })}
                                    placeholder="Select Time"
                                />
                            </Col>
                        </Row>
                    </Col>

                    <Col span={24}>
                        <Row gutter={[16, 16]}>
                            <Col span={12}>
                                <Text><b>Recipient Name <span className="text-danger">*</span></b></Text>
                                <Input
                                    placeholder="Recipient Name"
                                    allowClear
                                    value={InputDetails.RecipientName}
                                    style={{ width: '100%' }}
                                    onChange={(e) => setInputDetails({ ...InputDetails, RecipientName: e.target.value.toLocaleUpperCase() })}
                                />
                            </Col>

                            <Col span={12}>
                                <Text><b>Payer Name <span className="text-danger">*</span></b></Text>
                                <Input
                                    placeholder="Payer Name"
                                    allowClear
                                    style={{ width: '100%' }}
                                    value={InputDetails.PayerName}
                                    onChange={(e) => {
                                        const input = e.target.value;
                                        const validFloat = input.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
                                        setInputDetails({ ...InputDetails, PayerName: validFloat })
                                    }}
                                />
                            </Col>
                        </Row>
                    </Col>

                    <Col span={24}>
                        <Text><b>Description</b></Text>
                        <TextArea
                            placeholder="Description"
                            allowClear
                            style={{ width: '100%' }}
                            value={InputDetails.Description}
                            onChange={(e) => setInputDetails({ ...InputDetails, Description: e.target.value })}
                            rows={2}
                        />
                    </Col>

                    <Col span={24}>
                        <Button type="primary" block onClick={DenominationBTNClick} style={{ fontWeight: 'bold' }} >
                            Add Denomination
                        </Button>
                    </Col>
                </Row>
            </div>


            <Modal
                title="Enter Denominations"
                visible={isModalVisible}
                onOk={() => setIsModalVisible(false)}
                onCancel={() => setIsModalVisible(false)}
                width={700}
                footer={null}
            >
                <Table
                    size="small"
                    columns={columns}
                    dataSource={denomData}
                    pagination={false}
                    bordered
                    rowKey="denom"
                    summary={() => (
                        <Table.Summary fixed>
                            <Table.Summary.Row>
                                <Table.Summary.Cell colSpan={2}><b>Total</b></Table.Summary.Cell>
                                <Table.Summary.Cell><b>{total}</b></Table.Summary.Cell>
                            </Table.Summary.Row>
                        </Table.Summary>
                    )}
                />
                <Button type="primary" block onClick={handleSubmit}>
                    Submit
                </Button>
            </Modal >
        </>
    );
}
