import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { BASE_URL } from "../../App.js";
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Tooltip } from 'antd';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import { DeleteOutlined, UploadOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';
import AddSupplierModal from '../Masters/AddSupplierModel';
import AddItemModel from '../Masters/AddItemModel';

const { Text, Link } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function PurchaseReturnEntry() {
    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation')
    const gstType = localStorage.getItem('gstType');

    const [BillPaymentType, setBillPaymentType] = useState(null);
    const [PRHeadData, setPRHeadData] = useState([]);
    const [PRBodyData, setPRBodyData] = useState([]);
    const [returnQuantities, setReturnQuantities] = useState({});

    const [BankList, setBankList] = useState([]);

    const [EnteredData, setEnteredData] = useState({ ReturnOrCancel: "Return", ReturnType: "Good", ReturnComments: null });
    const [PaymentType, setPaymentType] = useState({ PaymentType: null, ChequeNo: null, ChequeDate: null, BankName: null, TransactionID: null, CreditDays: 0 });

    const PRNumber = location.state && location.state.PRNumber;

    useEffect(() => {
        PRDetailsLoad();
    }, []);

    const PRDetailsLoad = () => {
        setSpinning(true);

        const data = { type: "PRDataLoad", PRNumber: PRNumber }

        axios.post(BASE_URL + '/PurchaseEntryApi', data)
            .then(response => {
                setPRHeadData(response.data.message.Header[0]);
                setPRBodyData(response.data.message.Body);
                // set(response.data.message.Payment_Type);
                setPaymentType((prevState) => ({ ...prevState, PaymentType: response.data.message.Payment_Type }));
                setPaymentType((prevState) => ({ ...prevState, PaymentType: response.data.message.Payment_Type }));
                setBillPaymentType(response.data.message.Payment_Type);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                navigate(-1);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const handleInputChange = (itemCode, value) => {
        setReturnQuantities(prevState => ({
            ...prevState,
            [itemCode]: value
        }));
    };

    const PaymentTypeChange = (value) => {
        setPaymentType({ ...PaymentType, PaymentType: value })

        if (value === "Bank") {
            setSpinning(true);
            const datas = { type: "BankList" }
            axios.post(BASE_URL + '/CommonApi', datas)
                .then(response => {
                    setBankList(response.data.message);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        }
        setPaymentType((prevState) => ({ ...prevState, ChequeNo: null, ChequeDate: null, BankName: null, TransactionID: null, CreditDays: 0 }));
    }

    const handleReturnItem = () => {
        setSpinning(true);
        const returnData = PRBodyData
            .filter(row => returnQuantities[row.ItemCode] && returnQuantities[row.ItemCode] > 0)
            .map(row => ({
                ItemCode: row.ItemCode,
                ReturnQuantity: returnQuantities[row.ItemCode],
                PRNumber: PRNumber,
            }));

        if (returnData.length === 0) {
            AlertMsg("info", "No items selected for return!", 2);
            setSpinning(false);
            return false;
        }

        if (!PaymentType.PaymentType) {
            AlertMsg("warning", "Payment Type is Required.!", 1);
            setSpinning(false);
            return false;
        }

        const data = {
            type: "ReturnItems",
            gstType: gstType,
            PRNumber: PRNumber,
            UserId: UserID,
            ReturnOrCancel: EnteredData.ReturnOrCancel,
            ReturnType: EnteredData.ReturnType,
            ReturnComments: EnteredData.ReturnComments,
            PaymentType: PaymentType.PaymentType,
            ChequeNo: PaymentType.ChequeNo,
            ChequeDate: PaymentType.ChequeDate,
            BankName: PaymentType.BankName,
            TransactionID: PaymentType.TransactionID,
            CreditDays: PaymentType.CreditDays,
            returnData
        };

        axios.post(BASE_URL + '/PurchaseEntryApi', data)
            .then(response => {
                AlertMsg("success", response.data.message, 2);
                PRDetailsLoad();
                navigate(-1)
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const handleReturnAll = () => {
        setSpinning(true);

        if (!PaymentType.PaymentType) {
            AlertMsg("warning", "Payment Type is Required.!", 1);
            setSpinning(false);
            return false;
        }

        const data = {
            type: "ReturnAll",
            gstType: gstType,
            PRNumber: PRNumber,
            UserId: UserID,
            ReturnOrCancel: EnteredData.ReturnOrCancel,
            ReturnType: EnteredData.ReturnType,
            ReturnComments: EnteredData.ReturnComments,
            PaymentType: PaymentType.PaymentType,
            ChequeNo: PaymentType.ChequeNo,
            ChequeDate: PaymentType.ChequeDate,
            BankName: PaymentType.BankName,
            TransactionID: PaymentType.TransactionID,
            CreditDays: PaymentType.CreditDays,
            BillTotal: PRBodyData.reduce((acc, row) => acc + (row.TOTAL || 0), 0).toFixed(2),
        }

        axios.post(BASE_URL + '/PurchaseEntryApi', data)
            .then(response => {
                AlertMsg("success", response.data.message, 2);
                navigate(-1);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Purchase Return</b></h6>
                    </b>
                </Divider>
                <div className='row mt-3'>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>Name</b></Text>
                        <Input
                            placeholder="Name"
                            value={PRHeadData.Name}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>Mobile No</b></Text>
                        <Input
                            placeholder="Mobile No"
                            value={PRHeadData.MobileNo}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>GST No</b></Text>
                        <Input
                            placeholder="GST No"
                            value={PRHeadData.GSTNo}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>Address</b></Text>
                        <TextArea
                            rows={1}
                            placeholder="Address"
                            value={PRHeadData.Address}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>Reference Invoice Date</b></Text>
                        <Input
                            placeholder="Reference Invoice Date"
                            value={PRHeadData.RefInvDate}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>Reference Invoice No</b></Text>
                        <Input
                            placeholder="Reference Invoice No"
                            value={PRHeadData.RefInvNo}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>Purchase Date</b></Text>
                        <Input
                            placeholder="Purchase Date"
                            value={PRHeadData.PurchaseDate}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>PO Number</b></Text>
                        <Input
                            placeholder="PO Number"
                            value={PRHeadData.PONumber}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>Purchase Status</b></Text>
                        <Input
                            placeholder="Purchase Status"
                            value={PRHeadData.PurchaseStatus}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>Purchase Type</b></Text>
                        <Input
                            placeholder="Purchase Type"
                            value={PRHeadData.PurchaseType}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>Location</b></Text>
                        <Input
                            placeholder="Location"
                            value={PRHeadData.Location}
                            allowClear='true'
                            disabled
                        />
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff' }} />
                <div className="row">
                    <div className="col-md-6 mt-1">
                        <Text><b style={{ color: '#878793' }}>Return or Cancel</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Return or Cancel"
                            showSearch
                            optionFilterProp="label"
                            value={EnteredData.ReturnOrCancel}
                            onChange={(value) => setEnteredData({ ...EnteredData, ReturnOrCancel: value })}
                            onSearch={(value) => setEnteredData({ ...EnteredData, ReturnOrCancel: value })}
                            allowClear='true'
                            options={[
                                { value: 'Return', label: 'Return' },
                                { value: 'Cancel', label: 'Cancel' },
                            ]}
                        />
                    </div>
                    <div className="col-md-6 mt-1">
                        <Text><b style={{ color: '#878793' }}>Return Product Type</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Return Product Type"
                            showSearch
                            optionFilterProp="label"
                            value={EnteredData.ReturnType}
                            onChange={(value) => setEnteredData({ ...EnteredData, ReturnType: value })}
                            onSearch={(value) => setEnteredData({ ...EnteredData, ReturnType: value })}
                            allowClear='true'
                            options={[
                                { value: "Good", label: 'Good' },
                                { value: "Defective", label: 'Defective' },
                                { value: "Scrap", label: 'Scrap' },
                            ]}
                        />
                    </div>
                    <div className="col-md-12 mt-1">
                        <Text><b style={{ color: '#878793' }}>Enter Reason For Purchase Return.!</b></Text>
                        <TextArea
                            rows={2}
                            placeholder="Enter Reason For Purchase Return.!"
                            value={EnteredData.ReturnComments}
                            onChange={(e) => setEnteredData({ ...EnteredData, ReturnComments: e.target.value })}
                            allowClear='true'
                        />
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff' }} />
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                            <TableRow >
                                <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Item</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Rate</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Qty</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Discount</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Discount Value</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>GST</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>GST Value</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Total</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Return Quantity</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {PRBodyData && PRBodyData.length > 0 ? (
                                <>
                                    {PRBodyData.map((row, index) => (
                                        <TableRow key={row.ItemCode}>
                                            <TableCell align="center">{index + 1}</TableCell>
                                            <TableCell align="center">{row.Item || "-"}</TableCell>
                                            {/* <TableCell align="right">{row.Price.toFixed(2) || 0}</TableCell> */}
                                            <TableCell align="right">
                                                {gstType === 'Includes'
                                                    ? (row.Price - row.IGST_value).toFixed(2) || 0
                                                    : row.Price.toFixed(2) || 0
                                                }
                                            </TableCell>
                                            <TableCell align="center">{row.Qunatity || 0}</TableCell>
                                            <TableCell align="center">{row.Discount_Percentage + "%" || 0}</TableCell>
                                            <TableCell align="right">{row.Discount_Value.toFixed(2) || 0}</TableCell>
                                            <TableCell align="center">{row.IGST_percentage + "%" || 0}</TableCell>
                                            <TableCell align="right">{row.IGST_value.toFixed(2) || 0}</TableCell>
                                            <TableCell align="right">
                                                {/* {row.TOTAL.toFixed(2) || 0} */}
                                                {gstType === 'Includes'
                                                    ? ((row.Price * row.Qunatity) - row.Discount_Value).toFixed(2) || 0
                                                    : (((row.Price * row.Qunatity) + (row.IGST_value)) - row.Discount_Value).toFixed(2) || 0
                                                }
                                            </TableCell>
                                            <TableCell align="center">
                                                <Input
                                                    style={{ width: '50%' }}
                                                    placeholder="Return Qty"
                                                    value={returnQuantities[row.ItemCode] || ""}
                                                    onChange={(e) => {
                                                        const input = e.target.value;
                                                        const numbersOnly = input.replace(/\D/g, '');
                                                        handleInputChange(row.ItemCode, numbersOnly);
                                                        if (row.Qunatity < numbersOnly) {
                                                            AlertMsg("info", "Entered quantity is greater than the purchased quantity!", 2);
                                                            handleInputChange(row.ItemCode, '');
                                                        }
                                                    }}
                                                    allowClear='true'
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    <TableRow>
                                        <TableCell colSpan={8}><center><b>Final Total</b></center></TableCell>
                                        <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                            <b>{PRBodyData.reduce((acc, row) => acc + (row.TOTAL || 0), 0).toFixed(2)}</b>
                                        </TableCell>
                                        <TableCell />
                                    </TableRow>

                                </>
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={20}>
                                        <center>
                                            <b className='text-danger'>No Data Found.!</b>
                                        </center>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <br />
                <div className='row'>
                    <div className="col-md-4">
                        <Text>
                            <b style={{ color: '#878793' }}>Payment Type</b><b className="text-danger"> *</b>
                        </Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="PaymentType"
                            showSearch
                            optionFilterProp="label"
                            value={PaymentType.PaymentType}
                            onChange={PaymentTypeChange}
                            onSearch={(value) => setPaymentType({ ...PaymentType, PaymentType: value })}
                            allowClear='true'
                            disabled={BillPaymentType === "Credit" ? true : false}
                            options={[
                                { value: 'Cash', label: 'Cash' },
                                { value: 'Bank', label: 'Bank' },
                                { value: 'Credit', label: 'Credit' },
                                { value: 'Cheque', label: 'Cheque' },
                            ]}
                        />
                    </div>
                    {PaymentType.PaymentType === "Bank" && (
                        <>
                            <div className="col-md-4">
                                <Text><b style={{ color: '#878793' }}>Bank Name</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Bank Name"
                                    showSearch
                                    optionFilterProp="label"
                                    value={PaymentType.BankName}
                                    onChange={(value) => setPaymentType({ ...PaymentType, BankName: value })}
                                    onSearch={(value) => setPaymentType({ ...PaymentType, BankName: value })}
                                    allowClear='true'
                                >
                                    {BankList && BankList.length > 0 ? (
                                        BankList.map((row) => (
                                            <Option key={row.Value} value={row.Value} label={row.Label}>
                                                {row.Label}
                                            </Option>
                                        ))
                                    ) : null}
                                </Select>
                            </div>
                            <div className="col-md-4">
                                <Text><b style={{ color: '#878793' }}>Transaction ID</b></Text>
                                <Input
                                    placeholder="Transaction ID"
                                    allowClear='true'
                                    value={PaymentType.TransactionID}
                                    onChange={(e) => setPaymentType({ ...PaymentType, TransactionID: e.target.value })}
                                />
                            </div>
                        </>
                    )}

                    {PaymentType.PaymentType === "Cheque" && (
                        <>
                            <div className="col-md-4">
                                <Text><b style={{ color: '#878793' }}>Cheque No</b></Text>
                                <Input
                                    placeholder="Cheque No"
                                    allowClear='true'
                                    value={PaymentType.ChequeNo}
                                    onChange={(e) => setPaymentType({ ...PaymentType, ChequeNo: e.target.value })}
                                />
                            </div>
                            <div className="col-md-4">
                                <Text><b style={{ color: '#878793' }}>Cheque Date</b></Text>
                                <DatePicker
                                    style={{ width: '100%' }}
                                    placeholder="Cheque Date"
                                    value={PaymentType.ChequeDate ? moment(PaymentType.ChequeDate).startOf('day') : null}
                                    onChange={(date) => setPaymentType({ ...PaymentType, ChequeDate: date ? date.format('YYYY-MM-DD') : null })}
                                    allowClear='true'
                                />
                            </div>
                        </>
                    )}
                </div>
                <div className="row">
                    <div className="col-md-6 mt-2">
                        <Button color="cyan" variant="solid" block onClick={handleReturnItem}><b>Return by Items</b></Button>
                    </div>
                    <div className="col-md-6 mt-2">
                        <Button type="primary" block onClick={handleReturnAll}><b>Return All</b></Button>
                    </div>
                    <div className="col-md-12 mt-2">
                        <Button color="danger" variant="solid" block onClick={() => navigate(-1)}><b>Cancel</b></Button>
                    </div>
                </div>
            </div>
            <br /><br /><br />
        </>
    );
}