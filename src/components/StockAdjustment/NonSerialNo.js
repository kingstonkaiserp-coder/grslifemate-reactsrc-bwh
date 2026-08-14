import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Table, Checkbox, Radio, Tooltip } from 'antd';
import { Backdrop, TextField, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import { DeleteOutlined } from '@ant-design/icons';
import ErrorIcon from '@mui/icons-material/Error';
import axios from 'axios';
import { BASE_URL } from '../../App';


const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function NonSerialNumberWise() {

    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = useState(false);

    const [InputDetails, setInputDetails] = useState({ Item: null, Quantity: null, StockLocation: null, StockType: null, FlushAdd: 0 });

    const [tableData, setTableData] = useState([]);
    const [ItemList, setItemList] = useState([]);
    const [LocationList, setLocationList] = useState([]);
    const [StockDetails, setStockDetails] = useState([]);

    const qtyInputRef = useRef(null);
    const addButtonRef = useRef(null);

    const StockModuleType = location.state && location.state.StockModuleType;

    const UserId = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    useEffect(() => {
        setTableData([]);
    }, [StockModuleType]);

    useEffect(() => {
        setInputDetails((prevState) => ({ ...prevState, StockType: 'Good', }));
        ItemLoad();
    }, []);

    const ItemLoad = () => {
        setSpinning(true);
        const data = { type: "StockItemListLoad", ItemType: "NonSerialNumbers" }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                setItemList(response.data.message.ItemList);
                setLocationList(response.data.message.LocationList);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const ItemChange = (value) => {
        setInputDetails({ ...InputDetails, Item: value });

        if (value) {
            setSpinning(true);
            const data = { type: "StockDetailsLoad", Item: value }
            axios.post(BASE_URL + '/StockAdjustmentApi', data)
                .then(response => {
                    setStockDetails(response.data.message[0]);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setStockDetails([]);
        }
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const handleKeyPress = (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            if (addButtonRef.current) {
                addButtonRef.current.click();
            }
        }
    };

    const handleAddClick = () => {
        if (!InputDetails.Item || !InputDetails.Quantity || !InputDetails.StockLocation) {
            AlertMsg('warning', 'Please fill both item and quantity.', 2);
            return false;
        }

        const Item = InputDetails.Item;
        const splitItemName = Item.split("^");
        const ItemId = splitItemName[0];
        const ItemName = splitItemName[1];

        const Location = InputDetails.StockLocation;
        const splitLocationName = Location.split("^");
        const LocationId = splitLocationName[0];
        const LocationName = splitLocationName[1];

        const itemExists = tableData.some((row) =>
            row.ItemId === ItemId &&
            row.ItemName === ItemName &&
            row.Quantity === InputDetails.Quantity &&
            row.LocationName === LocationName &&
            row.StockType === InputDetails.StockType
        );
        if (itemExists) {
            setInputDetails((prevState) => ({ ...prevState, Quantity: null, }));
            qtyInputRef.current.focus();
            AlertMsg('error', 'This item with the same quantity has already been added.', 2);
            return false;
        }

        const newRow = {
            key: Math.random().toString(36).substr(2, 9),
            ItemId: ItemId,
            ItemName: ItemName,
            Quantity: InputDetails.Quantity,
            LocationId: LocationId,
            LocationName: LocationName,
            StockType: InputDetails.StockType
        };
        setTableData([...tableData, newRow]);
        setInputDetails((prevState) => ({ ...prevState, Quantity: null, }));
        qtyInputRef.current.focus();
    };

    const handleDelete = (key) => {
        setTableData(tableData.filter((row) => row.key !== key));
        AlertMsg('info', 'Item removed successfully.', 1);
    };

    const columns = [
        { title: 'S.No', dataIndex: 'sno', key: 'sno', render: (_, __, index) => index + 1 },
        // { title: 'Item Id', dataIndex: 'ItemId', key: 'ItemId' },
        // { title: 'Item Name', dataIndex: 'ItemName', key: 'ItemName' },
        { title: 'Location', dataIndex: 'LocationName', key: 'LocationName' },
        { title: 'StockType', dataIndex: 'StockType', key: 'StockType' },
        { title: 'Quantity', dataIndex: 'Quantity', key: 'Quantity' },
        {
            title: 'Action', key: 'action', render: (_, record) => (
                <Button type="link" danger onClick={() => handleDelete(record.key)}>
                    <DeleteOutlined />
                </Button>
            ),
        },
    ];

    const CheckBoxChange = (e) => {
        const value = e.target.checked ? 1 : 0;
        setInputDetails((prevState) => ({ ...prevState, FlushAdd: value, }));
    };

    const handleSubmitClick = () => {
        setSpinning(true);

        if (tableData.length === 0) {
            AlertMsg('error', 'Please enter the item details before submitting.!', 2);
            setSpinning(false);
            return false;
        }

        const data = {
            type: "NonSerialNumberInsert",
            TableData: tableData,
            FlushAdd: InputDetails.FlushAdd,
            UserId: UserId,
            UserLocation: UserLocation,
            StockModuleType: StockModuleType
        }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                AlertMsg("success", response.data.message, 3);
                setInputDetails({ Item: null, Quantity: null, StockLocation: null, StockType: "Good", FlushAdd: 0 });
                setTableData([]);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const css = `
        .ant-table-thead {
            background: linear-gradient(90deg, #7b81ec, #3bd1d3) !important;
        }

        .ant-table-thead > tr > th {
            background: inherit !important;
            color: white !important;
            font-weight: bold;
            text-align: center;
            border: none;
        }

        .ant-table-column-sorters {
            color: white !important;
        }

    `;

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className='m-4'>
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        {StockModuleType === "Plus" ? (
                            <h6><b>Non Serial Number Stock Adjustment (+)</b></h6>
                        ) : (
                            <h6><b>Non Serial Number Stock Adjustment (-)</b></h6>
                        )}
                    </b>
                </Divider>
                {StockModuleType === "Plus" && (
                    <>
                        <span style={{ float: "right" }}><Checkbox onChange={CheckBoxChange}>Flush & Add</Checkbox></span>
                        <br />
                    </>
                )}
                <div className='row'>
                    <div className="col-md-6 mt-2">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text>Item <b className="text-danger"> *</b></Text>
                            <Text style={{ fontWeight: 'bold', fontSize: '14px' }}>Available Stock:
                                <Tooltip
                                    placement="leftBottom"
                                    color={"blue"}
                                    title={
                                        <>
                                            <div style={{ fontSize: '12px', lineHeight: '1.5' }}>
                                                <b>Good Stock:</b> {StockDetails.Good || 0}<br />
                                                <b>Defective Stock:</b> {StockDetails.Defective || 0}<br />
                                                <b>Scrap Stock:</b> {StockDetails.Scrap || 0}
                                            </div>
                                        </>
                                    }
                                >
                                    <ErrorIcon style={{ color: '#1677ff', fontSize: '17px', cursor: 'pointer' }} />
                                </Tooltip>
                            </Text>
                        </div>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Name"
                            value={InputDetails.Item}
                            onChange={ItemChange}
                            // onChange={(value) => setInputDetails({ ...InputDetails, Item: value })}
                            onSearch={(value) => setInputDetails({ ...InputDetails, Item: value })}
                            showSearch
                            optionFilterProp="label"
                            allowClear
                            required
                            disabled={tableData.length > 0}
                        >
                            {ItemList && ItemList.length > 0 ? (
                                ItemList.map((row) => (
                                    <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-md-6 mt-2">
                        <Text>Stock Location <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Stock Location"
                            value={InputDetails.StockLocation}
                            onChange={(value) => setInputDetails({ ...InputDetails, StockLocation: value })}
                            onSearch={(value) => setInputDetails({ ...InputDetails, StockLocation: value })}
                            showSearch
                            optionFilterProp="label"
                            allowClear
                            required
                        >
                            {LocationList && LocationList.length > 0 ? (
                                LocationList.map((row) => (
                                    <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-md-6 mt-2">
                        <Text>Stock Type <b className="text-danger"> *</b></Text>
                        <br />
                        <Radio.Group
                            name="radiogroup"
                            defaultValue={"Good"}
                            onChange={(e) => setInputDetails({ ...InputDetails, StockType: e.target.value })}
                            options={[
                                {
                                    value: "Good",
                                    label: 'Good',
                                },
                                {
                                    value: "Defective",
                                    label: 'Defective',
                                },
                                {
                                    value: "Scrap",
                                    label: 'Scrap',
                                },
                            ]}
                        />
                    </div>
                    <div className="col-md-6 mt-2">
                        <Text>Quantity <b className="text-danger"> *</b></Text>
                        <Input
                            style={{ width: '100%' }}
                            placeholder="Quantity"
                            value={InputDetails.Quantity}
                            onChange={(e) => setInputDetails({ ...InputDetails, Quantity: e.target.value })}
                            ref={qtyInputRef}
                            onKeyDown={handleKeyPress}
                        />
                    </div>
                    <div className="col-md-12 mt-2">
                        <br />
                        <Button type="primary" block onClick={handleAddClick} ref={addButtonRef}>
                            <b>Add</b>
                        </Button>
                    </div>
                </div>
                <div className="mt-2">
                    <Table
                        columns={columns}
                        dataSource={tableData}
                        rowKey={(record, index) => index}
                        pagination={true}
                    />
                </div>
                <div className='row mt-3'>
                    <div className="col-md-12 mt-2">
                        <Button type="primary" block onClick={handleSubmitClick}>
                            <b>Submit</b>
                        </Button>
                    </div>
                </div>
            </div>
            <style>{css}</style>
        </>
    );
}

