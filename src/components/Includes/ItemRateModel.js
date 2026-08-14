import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';

import axios from 'axios';
import { BASE_URL } from "../../App.js";

import { AppBar, Box, Toolbar, Typography, IconButton, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Collapse, MenuItem, Menu, CircularProgress, Backdrop } from '@mui/material';
import { Input, Button, message, DatePicker, Select, Divider, Spin, Upload, Tooltip, Modal, Typography as TG, List as ANTList, Card, Table } from 'antd';

const { Text } = TG;
const { TextArea } = Input;
const { Option } = Select;

export default function MenuAppBar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [ItemListData, setItemListData] = useState([]);
    const [ItemRateDetails, setItemRateDetails] = useState(null);
    const [ModelLoader, setModelLoader] = useState(false);
    const [SelectedItem, setSelectedItem] = useState(null);

    const ItemRef = useRef();
    const AddBTnRef = useRef();

    useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.key === "F10") {
                setIsModalOpen(true);
            }
        };

        window.addEventListener("keydown", handleKeyPress);
        return () => {
            window.removeEventListener("keydown", handleKeyPress);
        };
    }, []);

    useEffect(() => {
        if (isModalOpen) {
            ItemListLoad();
        } else {
            setSelectedItem(null);
            setItemListData([]);
            setItemRateDetails([]);
        }
        ItemRef.current?.focus();
    }, [isModalOpen]);


    if (location.pathname === '/' || location.pathname === '/login') {
        return null;
    }

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const ItemListLoad = () => {
        setModelLoader(true);
        const data = { type: "ItemList" }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setItemListData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setModelLoader(false);
            });
    };

    const ItemDetailsLoad = (value) => {
        setModelLoader(true);
        if (value) {
            const data = {
                ItemCode: value || SelectedItem,
                type: "ItemRateDetailsLoad",
            }

            axios.post(BASE_URL + '/CommonApi', data)
                .then(response => {
                    setItemRateDetails(response.data.message || null);
                    ItemRef.current?.focus();
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setModelLoader(false);
                });
        }
    };

    const columns = [
        {
            title: "Module",
            dataIndex: "Module",
            key: "Module",
            render: (text) => <Text style={{ color: "#666" }}>{text}</Text>,
        },
        {
            title: "Active Date",
            dataIndex: "ActiveDate",
            key: "ActiveDate",
            render: (text) => <Text style={{ color: "#666" }}>{text}</Text>,
        },
        {
            title: "Item",
            dataIndex: "Item",
            key: "Item",
            render: (text) => <Text style={{ color: "#666" }}>{text}</Text>,
        },
        {
            title: "Reference",
            dataIndex: "Reference",
            key: "Reference",
            render: (text) => <Text style={{ color: "#666" }}>{text}</Text>,
        },
        {
            title: "MRP",
            dataIndex: "MRP",
            key: "MRP",
            render: (text, record) => record.Module === "Purchase" ? <Text style={{ color: "#666" }}>{text}</Text> : null,
        },
        {
            title: "Rate",
            dataIndex: "Rate",
            key: "Rate",
            render: (text) => <Text style={{ color: "#666" }}>{text}</Text>,
        },
        {
            title: "Rate2",
            dataIndex: "Rate2",
            key: "Rate2",
            render: (text) => <Text style={{ color: "#666" }}>{text}</Text>,
        },
        {
            title: "Rate3",
            dataIndex: "Rate3",
            key: "Rate3",
            render: (text) => <Text style={{ color: "#666" }}>{text}</Text>,
        },
        {
            title: "Rate4",
            dataIndex: "Rate4",
            key: "Rate4",
            render: (text) => <Text style={{ color: "#666" }}>{text}</Text>,
        },
        {
            title: "CostRate",
            dataIndex: "CostRate",
            key: "CostRate",
            render: (text) => <Text style={{ color: "#666" }}>{text}</Text>,
        },
        {
            title: "ItemGroup",
            dataIndex: "ItemGroup",
            key: "ItemGroup",
            render: (text) => <Text style={{ color: "#666" }}>{text}</Text>,
        },
    ];


    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={ModelLoader} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <Modal
                title={<center><b>Item Rate Details</b></center>}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={[
                    <>
                        <Divider />
                        <center>
                            <Button key="close" type="primary" onClick={() => setIsModalOpen(false)}>Close</Button>
                        </center>
                    </>
                ]}
                width={950}
            >
                <div className="row">
                    <div className="col-md-12 mt-2">
                        <Text>Item <b className="text-danger">*</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Item"
                            showSearch
                            optionFilterProp="label"
                            value={SelectedItem}
                            onChange={(value) => {
                                setSelectedItem();
                                ItemDetailsLoad(value);
                            }}
                            allowClear
                        >
                            {ItemListData && ItemListData.length > 0 ? (
                                ItemListData.map((row) => (
                                    <Option key={row.Value} value={row.Value} label={row.Label}>{row.Label}</Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                </div>
                <Divider />
                <Card
                    style={{
                        borderRadius: 12,
                        background: "linear-gradient(135deg, #ffffff, #f9f9f9)",
                        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                        border: "1px solid #e0e0e0",
                    }}
                >
                    {ItemRateDetails && ItemRateDetails.length > 0 ? (
                        <Table
                            columns={columns}
                            dataSource={ItemRateDetails}
                            rowKey={(record) => record.Reference}
                        // pagination={{ pageSize: 5 }}
                        />
                    ) : (
                        <center>
                            <b className="text-danger">Data Not Found.!</b>
                        </center>
                    )}
                </Card>
            </Modal>
        </>
    );
}
