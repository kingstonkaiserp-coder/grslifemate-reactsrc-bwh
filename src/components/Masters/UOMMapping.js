import React, { useEffect, useState, useRef } from 'react';
import { Form, InputNumber, Card, Select, Typography, Divider, Button, message, Tooltip, Spin } from 'antd';
import { PlusOutlined, MinusCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { CircularProgress, Backdrop } from '@mui/material';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { Option } = Select;

const UomMappingForm = () => {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    const [MainItemDetails, setMainItemDetails] = useState({ Item: null, UOM: null, Quantity: null, Stock: null });
    const [subItems, setSubItems] = useState([]);
    const [ItemListData, setItemListData] = useState([]);
    const [UOMList, setUOMList] = useState([]);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        ItemListDataLoad();
        UOMListLoad();
    }, []);

    const ItemListDataLoad = () => {
        setSpinning(true);

        const data = { type: "ItemList" }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setItemListData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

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

    const MainItemChange = async (value) => {
        setMainItemDetails({ ...MainItemDetails, Item: value });

        if (value) {
            setSpinning(true);
            const mainItemPayload = {
                type: "UOMUpdateItemChange",
                ItemType: "MainItem",
                ItemCode: value,
                UserLocation: UserLocation
            };

            try {
                const response = await axios.post(`${BASE_URL}/CommonApi`, mainItemPayload);
                const RESPONSE = response.data.message.Data[0];
                const savedSubItems = response.data.message.ExistingData || [];

                if (!RESPONSE) {
                    AlertMsg("warning", "Main item details not found.!", 2);
                    setSpinning(false);
                    return;
                }

                setMainItemDetails(prev => ({
                    ...prev,
                    UOM: RESPONSE.UOM || '-',
                    Quantity: 1,
                    Stock: RESPONSE.quantity || 0,
                }));

                const formattedSubItems = savedSubItems.map(item => ({
                    MappingItem: Number(item.SubItemCode) || item.SubItemCode,
                    UOM: item.SubItemUOM || null,
                    Quantity: item.SubItemQuantity || null,
                    Stock: item.SubItemStock || null,
                    UOMOptions: UOMList || null
                }));

                setSubItems(formattedSubItems);
                setUOMList(response.data.message);

            } catch (error) {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching main/sub item details", 2);
            } finally {
                setSpinning(false);
            }
        } else {
            setMainItemDetails({ Item: null, UOM: null, Quantity: null, Stock: null });
            setSubItems([]);
        }
    };

    const handleSubItemChange = async (index, field, value) => {
        const updated = [...subItems];

        if (field === 'MappingItem') {
            if (value === MainItemDetails.Item) {
                AlertMsg("warning", "Main Item cannot be selected as Sub Item", 2);
                return;
            }

            const isDuplicate = subItems.some((item, idx) => idx !== index && item.MappingItem === value);
            if (isDuplicate) {
                AlertMsg("warning", "Duplicate Sub Item not allowed", 2);
                return;
            }

            setSpinning(true);
            const datas = {
                type: "UOMUpdateItemChange",
                ItemCode: value,
                UserLocation: UserLocation,
                ItemType: "SubItem",
            };

            try {
                const response = await axios.post(BASE_URL + '/CommonApi', datas);
                const RESPONSE = response.data.message[0];

                updated[index] = {
                    ...updated[index],
                    MappingItem: value || '-',
                    UOM: RESPONSE?.UOM || '-',
                    Stock: RESPONSE?.quantity || 0,
                    Quantity: 1,
                    UOMOptions: UOMList || []
                };

            } catch (error) {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching sub item details", 2);
            } finally {
                setSpinning(false);
            }
        } else {
            updated[index][field] = value;
        }

        setSubItems(updated);
    };

    const handleAddSubItem = () => {
        if (!MainItemDetails.Item || !MainItemDetails.UOM || !MainItemDetails.Quantity || !MainItemDetails.Stock) {
            AlertMsg('error', 'Please fill all Main Item details before adding sub-item mapping');
            return;
        }
        setSubItems([...subItems, { MappingItem: null, UOM: null, Quantity: null, Stock: null, UOMOptions: [] }]);

    };

    const handleRemoveSubItem = (index) => {
        const updated = [...subItems];
        updated.splice(index, 1);
        setSubItems(updated);
    };

    const handleSubmit = async () => {
        const mainItemFields = [
            { key: 'Item', label: 'Main Item' },
            { key: 'UOM', label: 'UOM' },
            { key: 'Quantity', label: 'Quantity' },
            { key: 'Stock', label: 'Stock' },
        ];

        for (let field of mainItemFields) {
            if (!MainItemDetails[field.key]) {
                AlertMsg('warning', `Please fill the ${field.label} in Main Item Details`, 2);
                const el = document.getElementById(`main-${field.key}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => el?.focus?.(), 300);
                return;
            }
        }

        for (let i = 0; i < subItems.length; i++) {
            const item = subItems[i];
            const subItemFields = [
                { key: 'MappingItem', label: 'Mapping Item' },
                { key: 'UOM', label: 'UOM' },
                { key: 'Quantity', label: 'Quantity' },
                { key: 'Stock', label: 'Stock' },
            ];

            for (let field of subItemFields) {
                if (!item[field.key]) {
                    AlertMsg('warning', `Please fill ${field.label} in Sub Item #${i + 1}`, 2);

                    const el = document.getElementById(`sub-${field.key}-${i}`);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    setTimeout(() => el?.focus?.(), 300);
                    return;
                }
            }
        }

        const payload = {
            MainItemItem: MainItemDetails.Item,
            MainItemUOM: MainItemDetails.UOM,
            MainItemQuantity: MainItemDetails.Quantity,
            MainItemStock: MainItemDetails.Stock,
            subItems: subItems,
            UserID: localStorage.getItem("UserID"),
            type: 'UOMUpdateInsert'
        };

        try {
            setSpinning(true);
            const response = await axios.post(`${BASE_URL}/CommonApi`, payload);
            AlertMsg('success', 'UOM Mapping saved successfully');
            setMainItemDetails({ Item: null, UOM: null, Quantity: null, Stock: null });
            setSubItems([]);
        } catch (error) {
            AlertMsg("warning", error?.response?.data?.message || "Error fetching sub item details", 2);
        } finally {
            setSpinning(false);
        }
    };


    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>

            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <h6><b>Item UOM Mapping</b></h6>
                </Divider>

                <Card>
                    <b><u>Main Item Details</u></b><br />
                    <div className="row">
                        <div className="col-md-4">
                            <Text>Item *</Text>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Select Main Item"
                                showSearch
                                optionFilterProp="label"
                                allowClear
                                value={MainItemDetails.Item}
                                onChange={MainItemChange}
                                onSearch={(value) => setMainItemDetails({ ...MainItemDetails, Item: value })}
                                disable={subItems.length > 0}
                            >
                                {ItemListData && ItemListData.length > 0 ? (
                                    ItemListData.sort((a, b) => (a?.Label || "").localeCompare(b?.Label || "")).map((row) => (
                                        <Option key={row.Value} value={row.Value} label={row.Label}>
                                            {row.Label}
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        </div>

                        <div className="col-md-2">
                            <Text>UOM *</Text>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Select UOM"
                                value={MainItemDetails.UOM}
                                onChange={(value) => setMainItemDetails({ ...MainItemDetails, UOM: value })}
                                disable={subItems.length > 0}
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

                        <div className="col-md-2">
                            <Text>Quantity *</Text>
                            <InputNumber
                                style={{ width: '100%' }}
                                min={0}
                                value={MainItemDetails.Quantity}
                                onChange={(value) => setMainItemDetails({ ...MainItemDetails, Quantity: value })}
                                disable={subItems.length > 0}
                            />
                        </div>

                        <div className="col-md-2">
                            <Text>Stock *</Text>
                            <InputNumber
                                style={{ width: '100%' }}
                                min={0}
                                value={MainItemDetails.Stock}
                                onChange={(value) => setMainItemDetails({ ...MainItemDetails, Stock: value })}
                                disabled
                            />
                        </div>

                        <div className="col-md-2">
                            <br />
                            <Button
                                type="dashed"
                                icon={<PlusOutlined />}
                                onClick={handleAddSubItem}
                            >
                                Add Mapping
                            </Button>
                        </div>
                    </div>
                    <Divider />

                    {subItems.length > 0 && (
                        <>
                            <b><u>Sub Item Mappings</u></b><br />
                            {subItems.map((item, index) => (
                                <div className="row" key={index} style={{ marginBottom: '10px' }}>
                                    <div className="col-md-4">
                                        <Text>Mapping Item *</Text>
                                        <Select
                                            id={`sub-MappingItem-${index}`}
                                            style={{ width: '100%' }}
                                            placeholder="Select Sub Item"
                                            showSearch
                                            optionFilterProp="label"
                                            allowClear
                                            value={item.MappingItem}
                                            onChange={(value) => handleSubItemChange(index, 'MappingItem', value)}
                                        >
                                            {ItemListData && ItemListData.length > 0 ? (
                                                ItemListData.sort((a, b) => (a?.Label || "").localeCompare(b?.Label || "")).map((row) => (
                                                    <Option key={row.Value} value={row.Value} label={row.Label}>
                                                        {row.Label}
                                                    </Option>
                                                ))
                                            ) : null}
                                        </Select>
                                    </div>

                                    <div className="col-md-2">
                                        <Text>UOM *</Text>
                                        <Select
                                            id={`sub-UOM-${index}`}
                                            style={{ width: '100%' }}
                                            value={item.UOM}
                                            onChange={(value) => handleSubItemChange(index, 'UOM', value)}
                                        >
                                            {item.UOMOptions && item.UOMOptions.length > 0 ? (
                                                item.UOMOptions.map((row) => (
                                                    <Option key={row.Value} value={row.Value} label={row.Label}>
                                                        {row.Label}
                                                    </Option>
                                                ))
                                            ) : null}

                                        </Select>
                                    </div>

                                    <div className="col-md-2">
                                        <Text>Quantity *</Text>
                                        <InputNumber
                                            id={`sub-Quantity-${index}`}
                                            style={{ width: '100%' }}
                                            min={0}
                                            value={item.Quantity}
                                            onChange={(value) => handleSubItemChange(index, 'Quantity', value)}
                                        />
                                    </div>

                                    <div className="col-md-2">
                                        <Text>Stock *</Text>
                                        <InputNumber
                                            id={`sub-Stock-${index}`}
                                            style={{ width: '100%' }}
                                            min={0}
                                            value={item.Stock}
                                            onChange={(value) => handleSubItemChange(index, 'Stock', value)}
                                        />
                                    </div>

                                    <div className="col-md-2">
                                        <br />
                                        <Button
                                            type="dashed"
                                            icon={<MinusCircleOutlined />}
                                            danger
                                            onClick={() => handleRemoveSubItem(index)}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                </div>
                            ))}

                            <Divider />
                            <Button type="primary" onClick={handleSubmit} block>
                                Save Mappings
                            </Button>
                        </>
                    )}
                </Card>
            </div>
        </>
    );
};

export default UomMappingForm;
