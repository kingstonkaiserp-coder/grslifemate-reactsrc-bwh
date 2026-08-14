import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Table, Checkbox, Radio, Tooltip } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { Backdrop, TextField, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import ErrorIcon from '@mui/icons-material/Error';
import axios from 'axios';
import { BASE_URL } from '../../App';


const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function SerialNumberWise() {

    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = useState(false);
    const [InputDetails, setInputDetails] = useState({ Item: null, SerialNumber: null, StockType: null, StockLocation: null, SerialNumber: null, FlushAdd: 0 });
    const [tableData, setTableData] = useState([]);
    const [ItemList, setItemList] = useState([]);
    const [LocationList, setLocationList] = useState([]);
    const [StockDetails, setStockDetails] = useState([]);
    const [SerialNoList, setSerialNoList] = useState([]);

    const SerialNoInputRef = useRef(null);
    const addButtonRef = useRef(null);

    const UserId = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    const StockModuleType = location.state && location.state.StockModuleType;

    useEffect(() => {
        setInputDetails({ Item: null, SerialNumber: null });
        setTableData([]);
    }, [StockModuleType]);

    useEffect(() => {
        ItemLoad();
        setInputDetails((prevState) => ({ ...prevState, StockType: 'Good', }));
    }, []);

    const ItemLoad = () => {
        setSpinning(true);
        const data = { type: "StockItemListLoad", ItemType: "SerialNoWise" }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                setItemList(response.data.message.ItemList);
                setLocationList(response.data.message.LocationList);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const ItemChange = (value) => {
        setInputDetails({ ...InputDetails, Item: value });

        if (!value) {
            setStockDetails([]);
            return;
        }

        setSpinning(true);

        if (StockModuleType === "Minus") {
            SerailNoListLoadApi(value, InputDetails.StockLocation);
        }

        const data1 = { type: "StockDetailsLoad", Item: value };
        axios.post(`${BASE_URL}/StockAdjustmentApi`, data1)
            .then((response) => {
                setStockDetails(response.data.message[0]);
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const LocationChange = (value) => {
        setInputDetails({ ...InputDetails, StockLocation: value });

        if (StockModuleType === "Minus") {
            SerailNoListLoadApi(InputDetails.Item, value);
        }
    }

    const SerailNoListLoadApi = (ItemCode, Location) => {

        if (ItemCode && Location) {
            setSpinning(true);

            const data = {
                type: "SerialNoListLoad",
                Item: ItemCode,
                Location: Location,
                UserLocation: UserLocation,
            };

            axios.post(`${BASE_URL}/StockAdjustmentApi`, data)
                .then((response) => {
                    setSerialNoList(response.data.message);
                })
                .catch((error) => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                })
                .finally(() => {
                    setSpinning(false);
                });
        }

    }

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
        if (!InputDetails.Item || !InputDetails.SerialNumber || !InputDetails.StockLocation) {
            AlertMsg('warning', 'Please fill all fields.', 3);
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


        const itemExists = tableData.some(
            (row) =>
                row.ItemId === ItemId &&
                row.ItemName === ItemName &&
                row.SerialNumber === InputDetails.SerialNumber
            // row.StockType === InputDetails.StockType &&
            // row.LocationName === LocationName
        );

        if (itemExists) {
            SerialNoInputRef.current.focus();
            setInputDetails((prevState) => ({ ...prevState, SerialNumber: null, }));
            AlertMsg('error', 'This serial number already exists.', 3);
            return false;
        }

        const newRow = {
            key: Math.random().toString(36).substr(2, 9),
            ItemId: ItemId,
            ItemName: ItemName,
            LocationId: LocationId,
            LocationName: LocationName,
            StockType: InputDetails.StockType,
            SerialNumber: InputDetails.SerialNumber,
        };

        setTableData([...tableData, newRow]);
        setInputDetails((prevState) => ({ ...prevState, SerialNumber: null, }));
        SerialNoInputRef.current.focus();
    };

    const handleDelete = (key) => {
        const updatedData = tableData.filter((row) => row.key !== key);
        setTableData(updatedData);
        AlertMsg('info', 'Item removed successfully.', 1);
    };

    const CheckBoxChange = (e) => {
        const value = e.target.checked ? 1 : 0;
        setInputDetails(prevState => ({ ...prevState, FlushAdd: value }));
    };

    const columns = [
        { title: 'S.No', dataIndex: 'sno', key: 'sno', render: (_, __, index) => index + 1 },
        // { title: 'Item Id', dataIndex: 'ItemId', key: 'ItemId' },
        // { title: 'Item Name', dataIndex: 'ItemName', key: 'ItemName' },
        { title: 'Location', dataIndex: 'LocationName', key: 'LocationName' },
        { title: 'Stock Type', dataIndex: 'StockType', key: 'StockType' },
        { title: 'Serial Number', dataIndex: 'SerialNumber', key: 'SerialNumber' },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <Button type="link" danger onClick={() => handleDelete(record.key)}>
                    <DeleteOutlined />
                </Button>
            ),
        },
    ];

    const handleSubmitClick = () => {
        setSpinning(true);

        if (tableData.length === 0) {
            AlertMsg('error', 'Please enter the item details before submitting.!', 3);
            setSpinning(false);
            return false;
        }

        const data = {
            type: "SerialNumberWiseInsert",
            TableData: tableData,
            FlushAdd: InputDetails.FlushAdd,
            UserId: UserId,
            UserLocation: UserLocation,
            StockModuleType: StockModuleType
        }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                AlertMsg("success", response.data.message, 3);

                setInputDetails({ Item: null, SerialNumber: null, StockType: 'Good', StockLocation: null, SerialNumber: null, FlushAdd: 0 });
                setTableData([]);
                setSerialNoList([]);
                setStockDetails([]);
                ItemLoad();

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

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
                            <h6><b>Serial Number Wise Stock Adjustment (+)</b></h6>
                        ) : (
                            <h6><b>Serial Number Wise Stock Adjustment (-)</b></h6>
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
                    <div className="col-md-4 mt-2">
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
                            placeholder="Item"
                            showSearch
                            optionFilterProp="label"
                            value={InputDetails.Item}
                            onChange={ItemChange}
                            onSearch={(value) => setInputDetails({ ...InputDetails, Item: value })}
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
                    <div className="col-md-4 mt-2">
                        <Text>Stock Location <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Stock Location"
                            value={InputDetails.StockLocation}
                            // onChange={(value) => setInputDetails({ ...InputDetails, StockLocation: value })}
                            onChange={LocationChange}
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
                    <div className="col-md-4 mt-2">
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
                    <div className="col-md-4 mt-2">
                        <Text>Serial Number <b className="text-danger"> *</b></Text>
                        {StockModuleType === "Plus" ? (
                            <Input
                                style={{ width: '100%' }}
                                placeholder="Serial Number"
                                value={InputDetails.SerialNumber}
                                onChange={(e) => setInputDetails({ ...InputDetails, SerialNumber: e.target.value })}
                                ref={SerialNoInputRef}
                                onKeyDown={handleKeyPress}
                            />
                        ) : (
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Serial Number"
                                value={InputDetails.SerialNumber}
                                onChange={(value) => setInputDetails({ ...InputDetails, SerialNumber: value })}
                                allowClear
                                required
                                ref={SerialNoInputRef}
                                onKeyDown={handleKeyPress}
                            >
                                {SerialNoList && SerialNoList.length > 0 ? (
                                    SerialNoList.map((row) => (
                                        <Option key={row.Value} value={row.Value} label={row.Label}>
                                            {row.Label}
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        )}
                    </div>
                    <div className="col-md-4 mt-2">
                        <br />
                        <Button type="primary" block onClick={handleAddClick} ref={addButtonRef}>
                            <b>Add</b>
                        </Button>
                    </div>
                </div>
                <div className="mt-4">
                    <Table
                        columns={columns}
                        dataSource={tableData}
                        rowKey="key"
                        pagination={false}
                    />
                </div>
                <div className='row mt-3'>
                    <div className="col-md-12 mt-2">
                        <Button type="primary" block onClick={handleSubmitClick}>
                            <b>Submit</b>
                        </Button>
                    </div>
                </div>
            </div >
            <style>{css}</style>
        </>
    );
}
