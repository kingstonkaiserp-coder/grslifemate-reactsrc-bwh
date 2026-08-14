import React, { useState, useEffect } from 'react';
import { Modal, Input, Button, message, Divider, Typography, Spin } from 'antd';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { TextArea } = Input;

export default function AddSupplierModal({ isModalOpen, setIsModalOpen, onSuccess }) {
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const Name = localStorage.getItem('UserID');

    const [SupplierDetails, setSupplierDetails] = useState({
        Name: null, MobileNo: null, Mail: null, GSTNo: null, Address1: null, Address2: null, CreditDays: null, CreditAmount: null, LedgerName: null, AccountLedgerName: null, AccountCode: null, PanNumber: null, TinNumber: null, CinNumber: null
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
        setSupplierDetails({ Name: null, MobileNo: null, Mail: null, GSTNo: null, Address1: null, Address2: null, CreditDays: null, CreditAmount: null, LedgerName: null, AccountLedgerName: null, AccountCode: null, PanNumber: null, TinNumber: null, CinNumber: null });

        SupplierAccountCodeLoad();
    }, [isModalOpen]);

    const SupplierAccountCodeLoad = () => {
        setSpinning(true);

        const datas = {
            LoginUserName: Name,
            type: "SupplierAccountCodeLoad"
        };

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setSupplierDetails((prevState) => ({ ...prevState, AccountCode: response.data.message || null, }));

                if (String(response.data.message).length >= 7) {
                    setDisableAccountCode(true);
                }
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const handleAddSupplier = () => {
        setSpinning(true);

        if (!SupplierDetails.Name || !SupplierDetails.MobileNo || !SupplierDetails.Address1) {
            AlertMsg("warning", "Fill all Required fields before adding supplier!", 1);
            setSpinning(false);
            return;
        }

        const datas = {
            ...SupplierDetails,
            LoginUserName: Name,
            type: "SupplierMasterAddNew"
        };

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setSupplierDetails({ Name: null, MobileNo: null, Mail: null, GSTNo: null, Address1: null, Address2: null, CreditDays: null, CreditAmount: null, LedgerName: null, AccountLedgerName: null, AccountCode: null, PanNumber: null, TinNumber: null, CinNumber: null });
                AlertMsg('success', 'Supplier added successfully!', 2);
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
            {contextHolder}
            <Modal
                open={isModalOpen}
                width={800}
                onCancel={() => setIsModalOpen(false)}
                footer={[
                    <Button key="cancel" onClick={() => setIsModalOpen(false)}>Cancel</Button>,
                    <Button key="submit" type="primary" loading={spinning} onClick={handleAddSupplier}>
                        Add Supplier
                    </Button>
                ]}
            >
                <Spin spinning={spinning}>
                    <Divider style={{ borderColor: '#1677ff' }}>Add New Supplier</Divider>
                    <div className="row">
                        <div className="col-md-12 mt-2">
                            <Text>Name <span className="text-danger"><b>*</b></span></Text>
                            <Input
                                placeholder="Name"
                                value={SupplierDetails.Name}
                                onChange={(e) => {
                                    setSupplierDetails({
                                        ...SupplierDetails,
                                        Name: e.target.value.toUpperCase(),
                                        LedgerName: e.target.value.toUpperCase(),
                                        AccountLedgerName: e.target.value.toUpperCase(),
                                    })
                                }}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2"><Text>GST No</Text>
                            <Input
                                placeholder="GST No"
                                value={SupplierDetails.GSTNo}
                                onChange={(e) => setSupplierDetails({ ...SupplierDetails, GSTNo: e.target.value.toUpperCase().slice(0, 15) })}
                                allowClear
                            /></div>
                        <div className="col-md-6 mt-2">
                            <Text>Mobile No <span className="text-danger"><b>*</b></span></Text>
                            <Input
                                placeholder="Mobile No"
                                value={SupplierDetails.MobileNo}
                                onChange={(e) => {
                                    const numbersOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                                    setSupplierDetails({ ...SupplierDetails, MobileNo: numbersOnly });
                                }}
                                allowClear
                            />
                        </div>
                        <div className="col-md-12 mt-2">
                            <Text>Email</Text>
                            <Input
                                placeholder="Email"
                                value={SupplierDetails.Mail}
                                onChange={(e) => setSupplierDetails({ ...SupplierDetails, Mail: e.target.value })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-12 mt-2">
                            <Text>Address 1 <span className="text-danger"><b>*</b></span></Text>
                            <TextArea
                                rows={1}
                                placeholder="Address 1"
                                value={SupplierDetails.Address1}
                                onChange={(e) => setSupplierDetails({ ...SupplierDetails, Address1: e.target.value.toUpperCase() })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-12 mt-2">
                            <Text>Address 2</Text>
                            <TextArea
                                rows={1}
                                placeholder="Address 2"
                                value={SupplierDetails.Address2}
                                onChange={(e) => setSupplierDetails({ ...SupplierDetails, Address2: e.target.value.toUpperCase() })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Credit Days</Text>
                            <Input
                                placeholder="Credit Days"
                                value={SupplierDetails.CreditDays}
                                onChange={(e) => {
                                    const numbersOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                                    setSupplierDetails({ ...SupplierDetails, CreditDays: numbersOnly })
                                }}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Credit Amount</Text>
                            <Input
                                placeholder="Credit Amount"
                                value={SupplierDetails.CreditAmount}
                                onChange={(e) => {
                                    const input = e.target.value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
                                    setSupplierDetails({ ...SupplierDetails, CreditAmount: input })
                                }}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Ledger Name</Text>
                            <Input
                                placeholder="Ledger Name"
                                value={SupplierDetails.LedgerName}
                                onChange={(e) => setSupplierDetails({ ...SupplierDetails, LedgerName: e.target.value.toUpperCase() })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Account Ledger Name</Text>
                            <Input
                                placeholder="Account Ledger Name"
                                value={SupplierDetails.AccountLedgerName}
                                onChange={(e) => setSupplierDetails({ ...SupplierDetails, AccountLedgerName: e.target.value.toUpperCase() })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Account Code</Text>
                            <Input
                                placeholder="Account Code"
                                value={SupplierDetails.AccountCode}
                                onChange={(e) => setSupplierDetails({ ...SupplierDetails, AccountCode: e.target.value.toUpperCase() })}
                                disabled={DisableAccountCode}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Pan Number</Text>
                            <Input
                                placeholder="Pan Number"
                                value={SupplierDetails.PanNumber}
                                onChange={(e) => setSupplierDetails({ ...SupplierDetails, PanNumber: e.target.value.toUpperCase() })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Tin Number</Text>
                            <Input
                                placeholder="Tin Number"
                                value={SupplierDetails.TinNumber}
                                onChange={(e) => setSupplierDetails({ ...SupplierDetails, TinNumber: e.target.value.toUpperCase() })}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Cin Number</Text>
                            <Input
                                placeholder="Cin Number"
                                value={SupplierDetails.CinNumber}
                                onChange={(e) => setSupplierDetails({ ...SupplierDetails, CinNumber: e.target.value.toUpperCase() })}
                                allowClear
                            />
                        </div>
                    </div>
                </Spin>
            </Modal>
        </>
    );
}
