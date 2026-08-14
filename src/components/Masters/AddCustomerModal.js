import React, { useState, useEffect } from 'react';
import { Modal, Input, Button, message, Divider, Typography, Spin, Select } from 'antd';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { TextArea } = Input;

export default function AddCustomerModal({ isModalOpen, setIsModalOpen, onSuccess }) {
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const Name = localStorage.getItem('UserID');

    const [CustomerDetails, setCustomerDetails] = useState({
        Name: null, MobileNo: null, Pincode: null, Mail: null, GSTNo: null, Address1: null, Address2: null, CreditDays: null, CreditAmount: null, LedgerName: null, AccountCode: null, RateMapping: 'F4'
    });
    const [DisableAccountCode, setDisableAccountCode] = useState(false);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        setCustomerDetails({ Name: null, MobileNo: null, Pincode: null, Mail: null, GSTNo: null, Address1: null, Address2: null, CreditDays: null, CreditAmount: null, LedgerName: null, AccountCode: null, RateMapping: 'F4' });

        CustomerAccountCodeLoad();
    }, [isModalOpen]);

    const CustomerAccountCodeLoad = () => {
        setSpinning(true);

        const datas = {
            LoginUserName: Name,
            type: "CustomerAccountCodeLoad"
        };

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setCustomerDetails((prevState) => ({ ...prevState, AccountCode: response.data.message || null, }));

                if (String(response.data.message).length >= 7) {
                    setDisableAccountCode(true);
                }
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }


    const handleAddCustomer = () => {
        setSpinning(true);

        if (!CustomerDetails.Name) {
            AlertMsg("warning", "Enter The Customer Name.!", 2);
            setSpinning(false);
            return false;
        } else if (!CustomerDetails.MobileNo) {
            AlertMsg("warning", "Enter The Mobile Number.!", 2);
            setSpinning(false);
            return false;
        } else if (!CustomerDetails.Address1) {
            AlertMsg("warning", "Enter The Address 1.!", 2);
            setSpinning(false);
            return false;
            // }else if (!CustomerDetails.Mail) {
            //     AlertMsg("warning", "Enter The Email.!", 2);
            //     setSpinning(false);
            //     return false;
        } else if (!CustomerDetails.Pincode) {
            AlertMsg("warning", "Enter The Pincode.!", 2);
            setSpinning(false);
            return false;
        }

        const datas = {
            ...CustomerDetails,
            LoginUserName: Name,
            type: "CustomerMasterAddNew"
        };

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setCustomerDetails({ Name: null, MobileNo: null, Pincode: null, Mail: null, GSTNo: null, Address1: null, Address2: null, CreditDays: null, CreditAmount: null, LedgerName: null, AccountCode: null, RateMapping: 'F4' });
                AlertMsg('success', 'Customer added successfully!', 2);
                setIsModalOpen(false);  // Close modal
                if (onSuccess) onSuccess(); // Refresh parent data if needed
            })
            .catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    return (
        <>
            <Modal
                open={isModalOpen}
                width={800}
                onCancel={() => setIsModalOpen(false)}
                footer={[
                    <Button key="cancel" onClick={() => setIsModalOpen(false)}>Cancel</Button>,
                    <Button key="submit" type="primary" loading={spinning} onClick={handleAddCustomer}>
                        Add Customer
                    </Button>
                ]}
            >
                {contextHolder}
                <Spin spinning={spinning}>
                    <Divider style={{ borderColor: '#1677ff' }}>Add New Customer</Divider>
                    <div className="row">
                        <div className="col-md-6 mt-2">
                            <Text>Name <b className='text-danger'>*</b></Text>
                            <Input
                                placeholder="Name"
                                value={CustomerDetails.Name}
                                onChange={(e) => {
                                    setCustomerDetails({
                                        ...CustomerDetails,
                                        Name: e.target.value.toUpperCase(),
                                        LedgerName: e.target.value.toUpperCase()
                                    })
                                }}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>GST No</Text>
                            <Input
                                placeholder="GST No"
                                value={CustomerDetails.GSTNo}
                                onChange={(e) => setCustomerDetails({ ...CustomerDetails, GSTNo: e.target.value.toUpperCase().slice(0, 15) })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-4 mt-2">
                            <Text>Mobile No <b className='text-danger'>*</b></Text>
                            <Input
                                placeholder="Mobile No"
                                value={CustomerDetails.MobileNo}
                                onChange={(e) => {
                                    const numbersOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                                    setCustomerDetails({ ...CustomerDetails, MobileNo: numbersOnly });
                                }}
                                allowClear
                            />
                        </div>
                        <div className="col-md-4 mt-2">
                            {/* <Text>Email <b className='text-danger'>*</b></Text> */}
                            <Text>Email</Text>
                            <Input
                                placeholder="Email"
                                value={CustomerDetails.Mail}
                                onChange={(e) => setCustomerDetails({ ...CustomerDetails, Mail: e.target.value })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-4 mt-2">
                            <Text>Pincode <b className='text-danger'>*</b></Text>
                            <Input
                                placeholder="Pincode"
                                value={CustomerDetails.Pincode}
                                onChange={(e) => {
                                    const numbersOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
                                    setCustomerDetails({ ...CustomerDetails, Pincode: numbersOnly });
                                }}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Address 1 <b className='text-danger'>*</b></Text>
                            <TextArea
                                rows={1}
                                placeholder="Address 1"
                                value={CustomerDetails.Address1}
                                onChange={(e) => setCustomerDetails({ ...CustomerDetails, Address1: e.target.value.toUpperCase() })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Address 2</Text>
                            <TextArea
                                rows={1}
                                placeholder="Address 2"
                                value={CustomerDetails.Address2}
                                onChange={(e) => setCustomerDetails({ ...CustomerDetails, Address2: e.target.value.toUpperCase() })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Credit Days</Text>
                            <Input
                                placeholder="Credit Days"
                                value={CustomerDetails.CreditDays}
                                onChange={(e) => {
                                    const numbersOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                                    setCustomerDetails({ ...CustomerDetails, CreditDays: numbersOnly })
                                }}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Credit Amount</Text>
                            <Input
                                placeholder="Credit Amount"
                                value={CustomerDetails.CreditAmount}
                                onChange={(e) => {
                                    const input = e.target.value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
                                    setCustomerDetails({ ...CustomerDetails, CreditAmount: input })
                                }}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Account Code</Text>
                            <Input
                                placeholder="Account Code"
                                value={CustomerDetails.AccountCode}
                                onChange={(e) => setCustomerDetails({ ...CustomerDetails, AccountCode: e.target.value.toUpperCase() })}
                                disabled={DisableAccountCode}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Ledger Name</Text>
                            <Input
                                placeholder="Ledger Name"
                                value={CustomerDetails.LedgerName}
                                onChange={(e) => setCustomerDetails({ ...CustomerDetails, LedgerName: e.target.value.toUpperCase() })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-12 mt-2">
                            <Text>Billing Rate Type</Text>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Billing Rate Type"
                                value={CustomerDetails.RateMapping}
                                onChange={(value) => setCustomerDetails({ ...CustomerDetails, RateMapping: value })}
                                allowClear='true'
                                options={[
                                    { value: 'F1', label: 'F1-Rate' },
                                    { value: 'F2', label: 'F2-Rate' },
                                    { value: 'F3', label: 'F3-Rate' },
                                    { value: 'F4', label: 'F4-Rate' },
                                ]}
                            />
                        </div>
                    </div>
                </Spin>
            </Modal>
        </>
    );
}
