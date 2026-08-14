import React, { useEffect, useState } from 'react';
import { Modal, Input, Button, message, Select, Divider, Typography, Spin } from 'antd';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, IconButton, CircularProgress } from '@mui/material';
import { PlusOutlined } from '@ant-design/icons';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function AddItemModal({ isModalOpen, setIsModalOpen, onItemAdded }) {
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [UOMList, setUOMList] = useState([]);

    const Name = localStorage.getItem('UserID');

    const [ItemDetails, setItemDetails] = useState({ ItemType: 'nonserialnumber', Code: null, Name: null, SGST: null, CGST: null, IGST: null, HSNCode: null, ROL: null, ROQ: null });

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        UOMListLoad();
    }, [isModalOpen]);

    const UOMListLoad = () => {
        setSpinning(true);

        const datas = { type: "UOMList" }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setUOMList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const AddBTNClick = () => {
        setSpinning(true);

        if (!ItemDetails.ItemType || !ItemDetails.Code  || !ItemDetails.Name || !ItemDetails.SGST || !ItemDetails.CGST || !ItemDetails.IGST) {
            AlertMsg("warning", "Fill All Fields Before Adding!", 1);
            setSpinning(false);
            return;
        }

        const data = {
            ItemType: ItemDetails.ItemType,
            Code: ItemDetails.Code,
            Name: ItemDetails.Name,
            SGST: ItemDetails.SGST,
            CGST: ItemDetails.CGST,
            IGST: ItemDetails.IGST,
            HSNCode: ItemDetails.HSNCode,
            ROL: ItemDetails.ROL,
            ROQ: ItemDetails.ROQ,
            LoginUserName: Name,
            type: "ItemMasterAdd"
        };

        axios.post(BASE_URL + '/CommonApi', data)
            .then(() => {
                setItemDetails({ ItemType: null, Code: null, Name: null, SGST: null, CGST: null, IGST: null, HSNCode: null, ROL: null, ROQ: null });
                AlertMsg('success', 'Item Added Successfully!', 2);
                onItemAdded(); // Refresh parent data
                setIsModalOpen(false); // Close modal
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <Modal
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                width={800}
                footer={[
                    <Button key="cancel" onClick={() => setIsModalOpen(false)}>Cancel</Button>,
                    <Button key="submit" type="primary" loading={spinning} onClick={AddBTNClick}>
                        Add Item
                    </Button>
                ]}
            >
                <Divider style={{ borderColor: '#1677ff' }}>Add New Item</Divider>
                <div>
                    <b className="text-danger">*</b> Fields Are Mandatory, balance Optional
                </div>

                <div className='row'>
                    <div className="col-md-3 mt-2">
                        <Text>Item Code <b className='text-danger'> *</b></Text>
                        <Input
                            placeholder="Item Code"
                            value={ItemDetails.Code}
                            onChange={(e) => setItemDetails({ ...ItemDetails, Code: e.target.value.toUpperCase() })}
                        />
                    </div>
                    <div className="col-md-9 mt-2">
                        <Text>Item Name <b className='text-danger'> *</b></Text>
                        <Input
                            placeholder="Item Name"
                            value={ItemDetails.Name}
                            onChange={(e) => setItemDetails({ ...ItemDetails, Name: e.target.value.toUpperCase() })}
                        />
                    </div>
                    <div className="col-md-4 mt-2">
                        <Text>Item Type <b className='text-danger'> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Item Type"
                            value={ItemDetails.ItemType}
                            onChange={(value) => setItemDetails({ ...ItemDetails, ItemType: value })}
                            options={[
                                { value: 'nonserialnumber', label: 'Non Serial No Item' },
                                { value: 'batchwise', label: 'Batch Item' },
                                { value: 'serialnowise', label: 'Serial No Item' },
                            ]}
                        />
                    </div>
                    <div className="col-md-4 mt-2">
                        <Text>HSN Code</Text>
                        <Input
                            placeholder="HSN Code"
                            value={ItemDetails.HSNCode}
                            onChange={(e) => setItemDetails({ ...ItemDetails, HSNCode: e.target.value.toUpperCase() })}
                        />
                    </div>
                    <div className="col-md-4 mt-2">
                        <Text>UOM</Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="UOM"
                            value={ItemDetails.UOM}
                            onChange={(value) => setItemDetails({ ...ItemDetails, UOM: value })}
                        >
                            {UOMList && UOMList.length > 0 ? (
                                UOMList.map((row) => (
                                    <Option key={row.Value} value={row.Value} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    {/* <div className="col-md-12 mt-2">
                        <div className="row">
                            <div className="col-4">
                                <Text>SGST % <b className='text-danger'> *</b></Text>
                                <Input
                                    placeholder="SGST %"
                                    value={ItemDetails.SGST}
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/[^0-9.]/g, '').slice(0, 3);
                                        setItemDetails({ ...ItemDetails, SGST: value });
                                    }}
                                    suffix="%"
                                />
                            </div>
                            <div className="col-4">
                                <Text>CGST % <b className='text-danger'> *</b></Text>
                                <Input
                                    placeholder="CGST %"
                                    value={ItemDetails.CGST}
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/[^0-9.]/g, '').slice(0, 3);
                                        setItemDetails({ ...ItemDetails, CGST: value });
                                    }}
                                    suffix="%"
                                />
                            </div>
                            <div className="col-4">
                                <Text>IGST % <b className='text-danger'> *</b></Text>
                                <Input
                                    placeholder="IGST %"
                                    value={ItemDetails.IGST}
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/[^0-9.]/g, '').slice(0, 3);
                                        setItemDetails({ ...ItemDetails, IGST: value });
                                    }}
                                    suffix="%"
                                />
                            </div>
                        </div>
                    </div> */}
                    <div className="col-md-12 mt-2">
                        <div className="row">
                            <div className="col-4">
                                <Text>SGST % <b className='text-danger'> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="SGST %"
                                    value={ItemDetails.SGST}
                                    onChange={(value) => {
                                        setItemDetails({
                                            ...ItemDetails,
                                            SGST: value,
                                            CGST: value,
                                            IGST: value * 2
                                        });
                                    }}
                                    options={[
                                        { value: '0', label: '0' },
                                        { value: '2.5', label: '2.5' },
                                        { value: '6', label: '6' },
                                        { value: '9', label: '9' },
                                        { value: '14', label: '14' },
                                    ]}
                                />
                            </div>
                            <div className="col-4">
                                <Text>CGST % <b className='text-danger'> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="CGST %"
                                    value={ItemDetails.CGST}
                                    onChange={(value) => {
                                        setItemDetails({
                                            ...ItemDetails,
                                            SGST: value,
                                            CGST: value,
                                            IGST: value * 2
                                        });
                                    }}
                                    options={[
                                        { value: '0', label: '0' },
                                        { value: '2.5', label: '2.5' },
                                        { value: '6', label: '6' },
                                        { value: '9', label: '9' },
                                        { value: '14', label: '14' },
                                    ]}
                                />
                            </div>
                            <div className="col-4">
                                <Text>IGST % <b className='text-danger'> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="IGST %"
                                    value={ItemDetails.IGST}
                                    onChange={(value) => {
                                        setItemDetails({
                                            ...ItemDetails,
                                            SGST: value / 2,
                                            CGST: value / 2,
                                            IGST: value
                                        });
                                    }}
                                    options={[
                                        { value: '0', label: '0' },
                                        { value: '5', label: '5' },
                                        { value: '12', label: '12' },
                                        { value: '18', label: '18' },
                                        { value: '28', label: '28' },
                                    ]}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 mt-2">
                        <Text>ROL</Text>
                        <Input
                            placeholder="ROL"
                            value={ItemDetails.ROL}
                            onChange={(e) => {
                                const value = e.target.value.replace(/[^0-9.]/g, '').slice(0, 10);
                                setItemDetails({ ...ItemDetails, ROL: value });
                            }}
                        />
                    </div>
                    <div className="col-md-6 mt-2">
                        <Text>ROQ</Text>
                        <Input
                            placeholder="ROQ"
                            value={ItemDetails.ROQ}
                            onChange={(e) => {
                                const value = e.target.value.replace(/[^0-9.]/g, '').slice(0, 10);
                                setItemDetails({ ...ItemDetails, ROQ: value });
                            }}
                        />
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff' }} />
            </Modal>
        </>
    );
}
