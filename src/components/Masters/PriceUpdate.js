import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from "react-router-dom";
import Swal from 'sweetalert2';
import moment from 'moment';
import { BASE_URL } from "../../App.js";
import * as XLSX from 'xlsx';
import axios from 'axios';

import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Tooltip } from 'antd';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress, Tab, Box, Stack } from '@mui/material';
import { DeleteOutlined, UploadOutlined, ReloadOutlined, PlusOutlined, DownloadOutlined, InboxOutlined } from '@ant-design/icons';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import ExcelFileData from '../ExcelFiles/TEST_UPLOADING.xlsx';

import { useConfig } from "../Includes/ConfigProvider";

const { Dragger } = Upload
const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function PriceUpdate() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const config = useConfig();
    const { MainMenuShowing } = config;

    const [ItemDetails, setItemDetails] = useState({ GroupName: "All", itemName: null, Reference: null, ActiveDate: null, Module: null, Price: null, Price2: null, Price3: null, Price4: null, MRP: 0 });

    const [ItemType, setItemType] = useState(null);
    const [ItemReference, setItemReference] = useState(null);
    const [ItemGroupListData, setItemGroupListData] = useState([]);
    const [ItemListData, setItemListData] = useState([]);
    const [rows, setRows] = useState([]);
    const [UploadExcelFile, setUploadExcelFile] = useState([]);
    const [value, setValue] = React.useState('1');

    const [ItemPriceDetails, setItemPriceDetails] = useState([]);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    const ItemGroupRef = useRef();
    const ItemNameRef = useRef();
    const ItemTypeRef = useRef();
    const ActiveDateRef = useRef();
    const ModuleRef = useRef();
    const PriceRef = useRef();
    const Price2Ref = useRef();
    const Price3Ref = useRef();
    const Price4Ref = useRef();
    const MRPRef = useRef();
    const AddBTnRef = useRef();
    const SubmitBTnRef = useRef();

    const ExcelUpload = {
        onRemove: (file) => {
            const newFileList = UploadExcelFile.filter((f) => f.uid !== file.uid);
            setUploadExcelFile(newFileList);
            AlertMsg("info", "File removed successfully", 2);
        },
        beforeUpload: (file) => {
            // replace file each time
            setUploadExcelFile([file]);
            AlertMsg("success", "File ready to upload!", 2);
            return false; // prevent auto upload
        },
        fileList: UploadExcelFile, // Antd expects "fileList"
    };

    useEffect(() => {
        setItemDetails((prevState) => ({ ...prevState, GroupName: "All", itemName: null, Reference: null, ActiveDate: null, Module: null, Price: null, Price2: null, Price3: null, Price4: null, MRP: 0 }));
        setItemPriceDetails([]);
        ItemListDataLoad();
        setRows([]);
        ItemGroupRef.current?.focus();
    }, [value]);

    useEffect(() => {
        ItemGroupListDataLoad();
        ItemListDataLoad();
    }, []);

    const ItemGroupListDataLoad = () => {
        // setSpinning(true);

        const data = { type: "ItemGroupList" }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setItemGroupListData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                // }).finally(() => {
                //     setSpinning(false);
            });
    };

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

    const ItemGroupChange = (value) => {
        setSpinning(true);
        // setItemDetails({ ...ItemDetails, })
        setItemDetails((prevState) => ({ ...prevState, GroupName: value, itemName: null, Reference: null, ActiveDate: null, Module: null, Price: 0, Price2: 0, Price3: 0, Price4: 0, MRP: 0 }));
        setRows([]);

        if (value) {
            const datas = { type: "PriceUpdateGroupChange", GroupCode: value }
            axios.post(BASE_URL + '/CommonApi', datas)
                .then(response => {
                    setItemListData(response.data.message);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setSpinning(false);
        }
    }

    const ItemChange = (value) => {
        setSpinning(true);
        // setItemDetails({ ...ItemDetails, itemName: value })
        setItemDetails((prevState) => ({ ...prevState, itemName: value, Reference: null, ActiveDate: null, Module: null, Price: 0, Price2: 0, Price3: 0, Price4: 0, MRP: 0 }));
        // setRows([]);

        if (value) {
            const datas = { type: "PriceUpdateItemChange", ItemCode: value }
            axios.post(BASE_URL + '/CommonApi', datas)
                .then(response => {
                    setItemType(response.data.message.ItemType);
                    setItemReference(response.data.message.ItemReference);
                    if (response.data.message.ItemType === "nonserialnumber") {
                        ActiveDateRef.current?.focus()
                    }

                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setSpinning(false);
        }
    };

    const ModuleChange = (value) => {
        setSpinning(true);
        setItemDetails({ ...ItemDetails, Module: value })
        if (value) {
            setItemDetails((prevState) => ({ ...prevState, Price: 0, Price2: 0, Price3: 0, Price4: 0, MRP: 0 }));
            const data = { type: "PriceUpdateModuleChange", Module: value, ItemCode: ItemDetails.itemName }
            axios.post(BASE_URL + '/CommonApi', data)
                .then(response => {
                    const AddedDetails = response.data.message.AddedDetails;
                    const dataArray = Array.isArray(AddedDetails) ? AddedDetails : [AddedDetails];

                    if (AddedDetails.length > 0) {
                        setItemDetails((prevState) => ({
                            ...prevState,
                            Price: dataArray[0].rate || 0,
                            Price2: dataArray[0].rate2 || 0,
                            Price3: dataArray[0].rate3 || 0,
                            Price4: dataArray[0].rate4 || 0,
                            MRP: dataArray[0].MRP || 0
                        }));
                    }
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setSpinning(false);
        }
    }

    const handleAddClick = () => {
        if (!ItemDetails.itemName || !ItemDetails.ActiveDate || !ItemDetails.Price || !ItemDetails.Module) {
            AlertMsg("warning", "Fill All Fields Before Add Button Click.!", 1);
            return false;
        } else {
            AlertMsg("success", "Added.!", 1);
        }

        const itemName = ItemDetails.itemName;
        const splitItemName = itemName.split("^");

        const newRow = {
            itemCode: splitItemName[0],
            itemName: splitItemName[1],
            Module: ItemDetails.Module,
            Reference: ItemDetails.Reference || '*',
            ActiveDate: ItemDetails.ActiveDate.format('YYYY-MM-DD') || '-',
            Price: ItemDetails.Price || 0,
            Price2: ItemDetails.Price2 || 0,
            Price3: ItemDetails.Price3 || 0,
            Price4: ItemDetails.Price4 || 0,
            MRP: ItemDetails.MRP || 0,
        };
        setRows([...rows, newRow]);
        setItemDetails((prevState) => ({ ...prevState, itemName: null, Reference: null, ActiveDate: null, Module: null, Price: null, Price2: null, Price3: null, Price4: null, MRP: 0 }));
        setItemType(null);
        ItemNameRef.current?.focus();
    };

    const handleRemoveClick = (index) => {
        const updatedRows = rows.filter((row, i) => i !== index);
        setRows(updatedRows);
    };

    const handleUpdateClick = () => {

        if (rows.length == 0) {
            AlertMsg("warning", "Add at least one item before updating.!!", 1);
            return false;
        }

        setSpinning(true);
        const data = {
            type: "PriceUpdate",
            UserID: UserID,
            UserLocation: UserLocation,
            TableRow: rows,
        }
        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                AlertMsg("success", response.data.message, 2);
                setItemDetails({ itemName: null, Reference: null, ActiveDate: null, Module: null, Price: null, MRP: 0 });
                setRows([]);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = ExcelFileData;
        link.download = 'ExcelTemplate.xlsx';
        link.click();
    };

    const handleDownloadOldRates = async () => {
        setSpinning(true);

        const isAllGroup = ItemDetails.GroupName === "All";
        const data = isAllGroup
            ? { type: "OldPriceListDownload" }
            : { type: "OldPriceListGroupDownload", GroupCode: ItemDetails.GroupName };

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                // AlertMsg("success", response.data.message, 2);

                const res_data = response.data.message;
                if (!res_data || res_data.length === 0) {
                    AlertMsg("info", "No data available to download.!!", 1);
                    return;
                }

                ExcelDownloadFunction(res_data)


            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const ExcelDownloadFunction = (data) => {
        const worksheet = XLSX.utils.json_to_sheet(data, { origin: "A1" });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'PriceList');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        const splitItemName = (ItemDetails.GroupName || 'EXCEL^All').split("^");
        const groupNamePart = splitItemName[1] || splitItemName[0];
        link.download = 'OldPriceList_' + groupNamePart + '.xlsx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    const UpLoadExcelBtnClick = () => {
        setSpinning(true);
        const formData = new FormData();
        UploadExcelFile.forEach((file) => {
            formData.append('ExcelFile', file);
            formData.append('UserID', UserID);
        });

        axios.post(BASE_URL + '/ExcelUpload', formData)
            .then(response => {
                Swal.fire({
                    icon: "success",
                    text: "Excel Uploaded Successfully.!"
                });

                setUploadExcelFile([]);
                setValue("1");
            }).catch(error => {
                Swal.fire({
                    icon: "warning",
                    title: error.response.data.message,
                    html: error.response.data.val.replace(/,/g, '<br>'),
                    willOpen: () => {
                        const titleElement = Swal.getTitle();
                        titleElement.style.fontSize = '16px';
                        titleElement.style.fontWeight = 'bold';

                        const popupElement = Swal.getPopup();
                        const textElement = popupElement.querySelector('.swal2-html-container');
                        if (textElement) {
                            textElement.style.fontSize = '13px';
                            textElement.style.fontWeight = 'bold';
                        }
                    }
                });
            }).finally(() => {
                setSpinning(false);
            });

    };

    const handleKeyDown = (e, nextRef, prevRef, isButton) => {
        if (isButton) {
            if (e.key === 'ArrowRight' && nextRef) {
                e.preventDefault();
                nextRef.current?.focus();
            } else if (e.key === 'ArrowLeft' && prevRef) {
                e.preventDefault();
                prevRef.current?.focus();
            }
        } else {
            if (e.key === 'Enter' && !e.shiftKey && nextRef) {
                e.preventDefault();
                nextRef.current?.focus();
            } else if (e.key === 'Enter' && e.shiftKey && prevRef) {
                e.preventDefault();
                prevRef.current?.focus();
            }
        }
    };

    const AllPriceItemChange = (value) => {
        setSpinning(true);
        setItemPriceDetails([]);
        setItemDetails({ ...ItemDetails, itemName: value, Reference: null, ActiveDate: null, Module: null, Price: null, Price2: null, Price3: null, Price4: null, MRP: 0 })

        if (value) {
            const datas = { type: "AllPriceUpdateItemChange", ItemCode: value }
            axios.post(BASE_URL + '/CommonApi', datas)
                .then(response => {
                    const itemDetails = response.data.message.ItemDetails || [];
                    let hasPurchase = itemDetails.some(item => item.Module === "Purchase");
                    let hasSales = itemDetails.some(item => item.Module === "Sales");
                    if (!hasPurchase) {
                        itemDetails.push({ itemcode: value, reference: "*", rate: "0.00", rate2: "0.00", rate3: "0.00", rate4: "0.00", MRP: 0, Module: "Purchase", ActiveDate: new Date().toISOString().split('T')[0], createdby: 1, createdon: new Date().toISOString(), modifiedby: null, modifiedon: null, status: 1 });
                    }
                    if (!hasSales) {
                        itemDetails.push({ itemcode: value, reference: "*", rate: "0.00", rate2: "0.00", rate3: "0.00", rate4: "0.00", MRP: 0, Module: "Sales", ActiveDate: new Date().toISOString().split('T')[0], createdby: 1, createdon: new Date().toISOString(), modifiedby: null, modifiedon: null, status: 1 });
                    }
                    setItemPriceDetails(itemDetails);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setSpinning(false);
        }
    }

    const handleInputChange = (index, field, value) => {
        const newData = [...ItemPriceDetails];
        if (field === 'ActiveDate') {
            // const validDate = moment(value).isValid() ? moment(value) : null;
            const validDate = value ? value.format('YYYY-MM-DD') : null;
            newData[index][field] = validDate;
        } else {
            newData[index][field] = value;
        }
        setItemPriceDetails(newData);
    };

    const handleAllPriceUpdateClick = () => {

        setSpinning(true);

        const datas = {
            type: "AllPriceUpdate",
            ItemDetails: ItemPriceDetails,
            UserID: UserID,
            UserLocation: UserLocation
        }
        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                AlertMsg("success", response.data.message, 3);
                setItemPriceDetails([])
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Price List Update</b></h6>
                    </b>
                </Divider>

                <TabContext value={value}>
                    <Box>
                        <TabList
                            onChange={handleChange}
                            textColor="none"
                            indicatorColor="none"
                            sx={{
                                display: 'flex',
                                gap: 1,
                                px: 1,
                                py: 0.5,
                                borderRadius: '12px',
                                backgroundColor: '#f5f5f5',
                            }}
                        >
                            {([
                                { label: 'Manual Entry', value: '1' },
                                { label: 'All Price Update', value: '2' },
                                { label: 'Excel Upload', value: '3' },
                            ]
                            ).map(({ icon, label, value }) => (
                                <Tab
                                    key={value}
                                    // icon={icon}
                                    iconPosition="start"
                                    value={value}
                                    label={<b>{label}</b>}
                                    sx={{
                                        minHeight: 36,
                                        px: 2,
                                        fontSize: 14,
                                        textTransform: 'none',
                                        borderRadius: 2,
                                        fontWeight: 500,
                                        transition: 'all 0.3s ease',
                                        color: 'text.primary',
                                        '&:hover': {
                                            transform: 'scale(1.05)',
                                        },
                                        '&.Mui-selected': {
                                            backgroundImage: 'linear-gradient(90deg, #3bd1d3, #7b81ec)',
                                            color: 'white',
                                            boxShadow: '0 3px 6px rgba(0,0,0,0.1)',
                                            '& svg': {
                                                color: 'white',
                                            },
                                        },
                                        '& svg': {
                                            fontSize: 18,
                                            color: 'inherit',
                                        },
                                    }}
                                />
                            ))}
                        </TabList>
                    </Box>

                    <TabPanel value="1">
                        <div className="row">
                            <div className="col-md-6 mt-2">
                                <Text>Item Group <b className="text-danger"> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Item Group"
                                    showSearch
                                    optionFilterProp="label"
                                    value={ItemDetails.GroupName}
                                    onChange={ItemGroupChange}
                                    onSearch={(value) => setItemDetails({ ...ItemDetails, GroupName: value })}
                                    required
                                    ref={ItemGroupRef}
                                    onKeyDown={(e) => {
                                        handleKeyDown(e, ItemNameRef, null, false)
                                    }}
                                >
                                    <Option value="All">All</Option>
                                    {ItemGroupListData && ItemGroupListData.length > 0 ? (
                                        ItemGroupListData.sort((a, b) => (a?.Label || "").localeCompare(b?.Label || "")).map((row) => (
                                            <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
                                                {row.Label}
                                            </Option>
                                        ))
                                    ) : null}
                                </Select>
                            </div>
                            <div className="col-md-6 mt-2">
                                <Text>Item Name <b className="text-danger"> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Item Name"
                                    showSearch
                                    optionFilterProp="label"
                                    value={ItemDetails.itemName}
                                    onChange={ItemChange}
                                    onSearch={(value) => setItemDetails({ ...ItemDetails, itemName: value })}
                                    allowClear='true'
                                    required
                                    ref={ItemNameRef}
                                    onKeyDown={(e) => {
                                        handleKeyDown(e, ItemTypeRef, ItemGroupRef, false)
                                    }}
                                >
                                    {ItemListData && ItemListData.length > 0 ? (
                                        ItemListData.sort((a, b) => (a?.Label || "").localeCompare(b?.Label || "")).map((row) => (
                                            <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
                                                {row.Label}
                                            </Option>
                                        ))
                                    ) : null}
                                </Select>
                            </div>
                            <div className="col-md-4 mt-2">
                                <Text>Reference No <b className="text-danger"> *</b></Text>
                                {ItemType === "nonserialnumber" ? (
                                    <Input
                                        style={{ width: '100%' }}
                                        placeholder="Reference No"
                                        value={"*"}
                                        disabled
                                    />
                                ) : (
                                    <Select
                                        style={{ width: '100%' }}
                                        placeholder="Reference No"
                                        showSearch
                                        optionFilterProp="label"
                                        value={ItemDetails.Reference}
                                        onChange={(value) => setItemDetails({ ...ItemDetails, Reference: value })}
                                        onSearch={(value) => setItemDetails({ ...ItemDetails, Reference: value })}
                                        allowClear='true'
                                        required
                                        ref={ItemTypeRef}
                                        onKeyDown={(e) => {
                                            handleKeyDown(e, ActiveDateRef, ItemNameRef, false)
                                        }}
                                    >
                                        {ItemReference && ItemReference.length > 0 ? (
                                            ItemReference.map((row) => (
                                                <Option key={row.reference} value={row.reference} label={row.reference}>
                                                    {row.reference}
                                                </Option>
                                            ))
                                        ) : null}
                                    </Select>
                                )}
                            </div>
                            <div className="col-md-4 mt-2">
                                <Text>Active Date <b className="text-danger"> *</b></Text>
                                <DatePicker
                                    style={{ width: '100%' }}
                                    placeholder="Active Date"
                                    value={ItemDetails.ActiveDate}
                                    onChange={(date) => setItemDetails({ ...ItemDetails, ActiveDate: date })}
                                    allowClear='true'
                                    ref={ActiveDateRef}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            const currentDate = moment();
                                            setItemDetails({ ...ItemDetails, ActiveDate: currentDate });
                                            ModuleRef.current?.focus();
                                        } else {
                                            handleKeyDown(e, ModuleRef, ItemNameRef, false)
                                        }
                                    }}
                                />
                            </div>
                            <div className="col-md-4 mt-2">
                                <Text>Module <b className="text-danger"> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Select Module"
                                    showSearch
                                    optionFilterProp="label"
                                    value={ItemDetails.Module}
                                    onChange={ModuleChange}
                                    // onChange={(value) => {
                                    //     setItemDetails({ ...ItemDetails, Module: value, Price: null })
                                    // }}
                                    onSearch={(value) => setItemDetails({ ...ItemDetails, Module: value })}
                                    allowClear='true'
                                    required
                                    ref={ModuleRef}
                                    onKeyDown={(e) => {
                                        handleKeyDown(e, PriceRef, ActiveDateRef, false)
                                    }}
                                >
                                    {MainMenuShowing.Purchase === 1 && (
                                        <Option value="Purchase">Purchase Price</Option>
                                    )}
                                    {MainMenuShowing.Sales === 1 && (
                                        <Option value="Sales">Sales Price</Option>
                                    )}
                                </Select>
                            </div>
                            <div className="col-md-3 mt-2">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text>Price  (F1)<b className="text-danger"> *</b></Text>
                                    {ItemDetails.Module !== "Purchase" && (
                                        <Text className="text-primary">(Mostly Used)</Text>
                                    )}
                                </div>
                                <Input
                                    style={{ width: '100%' }}
                                    placeholder="Price"
                                    value={ItemDetails.Price}
                                    onChange={(e) => {
                                        const input = e.target.value.toUpperCase();
                                        const numbersOnly = input.replace(/[^0-9.]/g, '');
                                        const truncatedInput = numbersOnly.slice(0, 10);
                                        if (numbersOnly.length > 10) {
                                            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                        }
                                        setItemDetails({ ...ItemDetails, Price: truncatedInput });
                                    }}
                                    allowClear='true'
                                    ref={PriceRef}
                                    onKeyDown={(e) => {
                                        handleKeyDown(e, Price2Ref, ModuleRef, false)
                                    }}
                                />
                            </div>
                            {ItemDetails.Module === "Purchase" ? (
                                <div className="col-md-3 mt-2">
                                    <Text>MRP </Text>
                                    <Input
                                        style={{ width: '100%' }}
                                        placeholder="MRP"
                                        value={ItemDetails.MRP}
                                        onChange={(e) => {
                                            const input = e.target.value.toUpperCase();
                                            const numbersOnly = input.replace(/[^0-9.]/g, '');
                                            const truncatedInput = numbersOnly.slice(0, 10);
                                            if (numbersOnly.length > 10) {
                                                AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                            }
                                            setItemDetails({ ...ItemDetails, MRP: truncatedInput });
                                        }}
                                        allowClear='true'
                                        ref={MRPRef}
                                        onKeyDown={(e) => {
                                            handleKeyDown(e, AddBTnRef, Price4Ref, false)
                                        }}
                                    />
                                </div>
                            ) : (
                                <>
                                    <div className="col-md-3 mt-2">
                                        <Text>Price 2  (F2)</Text>
                                        <Input
                                            style={{ width: '100%' }}
                                            placeholder="Price"
                                            value={ItemDetails.Price2}
                                            onChange={(e) => {
                                                const input = e.target.value.toUpperCase();
                                                const numbersOnly = input.replace(/[^0-9.]/g, '');
                                                const truncatedInput = numbersOnly.slice(0, 10);
                                                if (numbersOnly.length > 10) {
                                                    AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                                }
                                                setItemDetails({ ...ItemDetails, Price2: truncatedInput });
                                            }}
                                            allowClear='true'
                                            ref={Price2Ref}
                                            onKeyDown={(e) => {
                                                handleKeyDown(e, Price3Ref, PriceRef, false)
                                            }}
                                        />
                                    </div>
                                    <div className="col-md-3 mt-2">
                                        <Text>Price 3  (F3)</Text>
                                        <Input
                                            style={{ width: '100%' }}
                                            placeholder="Price"
                                            value={ItemDetails.Price3}
                                            onChange={(e) => {
                                                const input = e.target.value.toUpperCase();
                                                const numbersOnly = input.replace(/[^0-9.]/g, '');
                                                const truncatedInput = numbersOnly.slice(0, 10);
                                                if (numbersOnly.length > 10) {
                                                    AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                                }
                                                setItemDetails({ ...ItemDetails, Price3: truncatedInput });
                                            }}
                                            allowClear='true'
                                            ref={Price3Ref}
                                            onKeyDown={(e) => {
                                                handleKeyDown(e, Price4Ref, Price2Ref, false)
                                            }}
                                        />
                                    </div>
                                    <div className="col-md-3 mt-2">
                                        <Text>Price 4  (F4)</Text>
                                        <Input
                                            style={{ width: '100%' }}
                                            placeholder="Price"
                                            value={ItemDetails.Price4}
                                            onChange={(e) => {
                                                const input = e.target.value.toUpperCase();
                                                const numbersOnly = input.replace(/[^0-9.]/g, '');
                                                const truncatedInput = numbersOnly.slice(0, 10);
                                                if (numbersOnly.length > 10) {
                                                    AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                                }
                                                setItemDetails({ ...ItemDetails, Price4: truncatedInput });
                                            }}
                                            allowClear='true'
                                            ref={Price4Ref}
                                            onKeyDown={(e) => {
                                                if (ItemDetails.Module === "Purchase") {
                                                    handleKeyDown(e, MRPRef, Price3Ref, false)
                                                } else {
                                                    handleKeyDown(e, AddBTnRef, Price3Ref, false)
                                                }
                                            }}
                                        />
                                    </div>
                                </>
                            )}
                            <div className="col-md-12 mt-2">
                                <Button
                                    type="primary"
                                    block
                                    onClick={handleAddClick}
                                    ref={AddBTnRef}
                                    onKeyDown={(e) => {
                                        if (rows.length > 0) {
                                            handleKeyDown(e, SubmitBTnRef, Price4Ref, true)
                                        } else {
                                            handleKeyDown(e, null, Price4Ref, true)
                                        }
                                    }}
                                >
                                    <b>Add</b>
                                </Button>
                            </div>
                        </div>
                        <br />

                        {rows.length > 0 && (
                            <>
                                <TableContainer component={Paper} sx={{ boxShadow: 1, borderRadius: 2 }}>
                                    <Table sx={{ minWidth: 650, tableLayout: 'auto' }} size="small" aria-label="a dense table">
                                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                            <TableRow>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Item Name</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Reference No</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Active Date</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Module</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Price</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Price 2</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Price 3</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Price 4</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>MRP</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Action</b></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {rows.length > 0 ? (
                                                <>
                                                    {rows.map((row, index) => (
                                                        <TableRow
                                                            key={index}
                                                            sx={{ '&:hover': { backgroundColor: '#f1f1f1' }, borderBottom: '1px solid #ddd' }}
                                                        >
                                                            <TableCell sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                                {row.itemName}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                                {row.Reference}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                                {row.ActiveDate}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                                {row.Module}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                                {row.Price}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                                {row.Price2}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                                {row.Price3}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                                {row.Price4}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                                {row.MRP}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                                <IconButton color="error" onClick={() => handleRemoveClick(index)} size="small">
                                                                    <DeleteOutlined />
                                                                </IconButton>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </>
                                            ) : (
                                                <>
                                                    <TableRow>
                                                        <TableCell colSpan={20}>
                                                            <center>
                                                                <Text type="danger">
                                                                    <b>Add Item Details.!</b>
                                                                </Text>
                                                            </center>
                                                        </TableCell>
                                                    </TableRow>
                                                </>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <Divider style={{ borderColor: '#1677ff', }} />
                                <div className="row">
                                    <div className="col-md-12">
                                        <Button
                                            type="primary"
                                            block
                                            onClick={handleUpdateClick}
                                            ref={SubmitBTnRef}
                                            onKeyDown={(e) => {
                                                handleKeyDown(e, null, AddBTnRef, true)
                                            }}
                                        >
                                            <b>Update Price</b>
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}
                    </TabPanel>

                    <TabPanel value="2">
                        <div className="row">
                            <div className="col-md-6 mt-2">
                                <Text>Item Group <b className="text-danger"> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Item Group"
                                    showSearch
                                    optionFilterProp="label"
                                    value={ItemDetails.GroupName}
                                    onChange={ItemGroupChange}
                                    onSearch={(value) => setItemDetails({ ...ItemDetails, GroupName: value })}
                                    required
                                >
                                    <Option value="All">All</Option>
                                    {ItemGroupListData && ItemGroupListData.length > 0 ? (
                                        ItemGroupListData.map((row) => (
                                            <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
                                                {row.Label}
                                            </Option>
                                        ))
                                    ) : null}
                                </Select>
                            </div>
                            <div className="col-md-6 mt-2">
                                <Text>Item Name <b className="text-danger"> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Item Name"
                                    showSearch
                                    optionFilterProp="label"
                                    value={ItemDetails.itemName}
                                    onChange={AllPriceItemChange}
                                    allowClear
                                    required
                                >
                                    {ItemListData && ItemListData.length > 0 ? (
                                        ItemListData.map((row) => (
                                            <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
                                                {row.Label}
                                            </Option>
                                        ))
                                    ) : null}
                                </Select>
                            </div>
                        </div>
                        <hr />

                        {ItemPriceDetails.length > 0 && (
                            <>
                                <TableContainer component={Paper} sx={{ boxShadow: 1, borderRadius: 2 }}>
                                    <Table sx={{ minWidth: 650, tableLayout: 'auto' }} size="small" aria-label="a dense table">
                                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                                            <TableRow>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Active Date</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Module</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Price (F1)</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Price (F2)</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Price (F3)</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>Price (F4)</b></TableCell>
                                                <TableCell align="center"><b style={{ color: 'white' }}>MRP</b></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {ItemPriceDetails.map((row, index) => (
                                                <TableRow key={index} sx={{ '&:hover': { backgroundColor: '#f1f1f1' }, borderBottom: '1px solid #ddd' }}>
                                                    <TableCell align="center">
                                                        <DatePicker
                                                            style={{ width: '100%' }}
                                                            placeholder="Active Date"
                                                            value={moment(row.ActiveDate) || null}
                                                            onChange={(date) => {
                                                                handleInputChange(index, 'ActiveDate', date);
                                                            }}
                                                            allowClear
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center">{row.Module || null}</TableCell>
                                                    <TableCell align="center">
                                                        <Input
                                                            size="small"
                                                            value={row.rate || 0}
                                                            onChange={(e) => handleInputChange(index, 'rate', e.target.value)}
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Input
                                                            size="small"
                                                            value={row.rate2 || 0}
                                                            onChange={(e) => handleInputChange(index, 'rate2', e.target.value)}
                                                            disabled={row.Module === "Purchase"}
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Input
                                                            size="small"
                                                            value={row.rate3 || 0}
                                                            onChange={(e) => handleInputChange(index, 'rate3', e.target.value)}
                                                            disabled={row.Module === "Purchase"}
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Input
                                                            size="small"
                                                            value={row.rate4 || 0}
                                                            onChange={(e) => handleInputChange(index, 'rate4', e.target.value)}
                                                            disabled={row.Module === "Purchase"}
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Input
                                                            size="small"
                                                            value={row.MRP || 0}
                                                            onChange={(e) => handleInputChange(index, 'MRP', e.target.value)}
                                                            disabled={row.Module === "Sales"}
                                                        />
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <Divider style={{ borderColor: '#1677ff' }} />
                                <div className="row">
                                    <div className="col-md-12">
                                        <Button
                                            type="primary"
                                            block
                                            onClick={handleAllPriceUpdateClick}
                                        >
                                            <b>Update Price</b>
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}
                    </TabPanel>

                    <TabPanel value="3">
                        <div>

                            <div className='mb-2' style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <div></div>

                                <div className='row'>
                                    <div className='col-md-4' style={{ minWidth: 250 }}>
                                        <Text>Item Group <b className="text-danger">*</b></Text>
                                        <Select
                                            style={{ width: '100%' }}
                                            placeholder="Select Item Group"
                                            showSearch
                                            optionFilterProp="label"
                                            value={ItemDetails.GroupName}
                                            onChange={ItemGroupChange}
                                            onSearch={(value) => setItemDetails({ ...ItemDetails, GroupName: value })}
                                            required
                                        >
                                            <Option value="All">All</Option>
                                            {ItemGroupListData?.map(row => (
                                                <Option
                                                    key={row.Value}
                                                    value={row.Value + "^" + row.Label}
                                                    label={row.Label}
                                                >
                                                    {row.Label}
                                                </Option>
                                            ))}
                                        </Select>
                                    </div>
                                    <div className='col-md-4'>
                                        <br />
                                        <Button
                                            type="primary"
                                            icon={<DownloadOutlined />}
                                            style={{
                                                backgroundColor: '#20a757',
                                                borderColor: '#20a757',
                                                borderRadius: '20px',
                                                minWidth: 220,
                                            }}
                                            onClick={handleDownloadOldRates}
                                        >
                                            Download Old Price List
                                        </Button>
                                    </div>
                                    <div className='col-md-4'>
                                        <br />
                                        <Button
                                            type="primary"
                                            icon={<DownloadOutlined />}
                                            style={{
                                                backgroundColor: '#20a757',
                                                borderColor: '#20a757',
                                                borderRadius: '20px',
                                                minWidth: 220,
                                            }}
                                            onClick={handleDownload}
                                        >
                                            Download New Excel Template
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <br />

                            <Dragger {...ExcelUpload}>
                                <p className="ant-upload-drag-icon">
                                    <InboxOutlined />
                                </p>
                                <p className="ant-upload-text">Click or drag the EXCEL file to this area to upload.</p>
                                <p className="ant-upload-hint">
                                    Support for single or bulk file uploads. Please do not upload the same file repeatedly.
                                </p>
                            </Dragger>
                            <br />
                            <Button
                                style={{
                                    backgroundColor: '#1677ff',
                                    borderColor: '#1677ff',
                                    color: '#fff',
                                    borderRadius: '20px',
                                    width: '100%',
                                }}
                                icon={<UploadOutlined />}
                                onClick={UpLoadExcelBtnClick}
                            >
                                <b>Upload Excel</b>
                            </Button>
                        </div>
                    </TabPanel>
                </TabContext>
            </div>
        </>
    );
}
