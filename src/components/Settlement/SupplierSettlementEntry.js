import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { BASE_URL } from "../../App.js";
import { Input, Button, message, Divider, Typography } from 'antd';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress } from '@mui/material';
import axios from 'axios';

const { Text } = Typography;

export default function SupplierSettlementEntry() {

    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = useState(false);
    const [SettlementData, setSettlementData] = useState([]);
    const [HeaderData, setHeaderData] = useState([]);
    const [addAmounts, setAddAmounts] = useState({});
    const [remainingAdvance, setRemainingAdvance] = useState(0);

    const UserID = localStorage.getItem('UserID');
    const locationValue = localStorage.getItem('UserLocation');
    const SupplierId = location.state?.SupplierId;
    const SupplierName = location.state?.SupplierName;

    useEffect(() => {
        SupplierDetailsLoad();
        setRemainingAdvance(0);
    }, []);

    const SupplierDetailsLoad = () => {
        setRemainingAdvance(0);
        setSpinning(true);
        axios.post(BASE_URL + '/SettlementEntryApi', { type: "SupplierSettlementDetailsLoad", SupplierId })
            .then(response => {
                setHeaderData(response.data.message.Header[0]);
                setRemainingAdvance(response.data.message.Header[0]?.AdvanceAmount || 0);
                setSettlementData(response.data.message.Trailer);
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const handleAmountChange = (index, value) => {
        const enteredAmount = Number(value) || 0;
        const previousAmount = Number(addAmounts[index]) || 0;
        const newRemainingAdvance = remainingAdvance + previousAmount - enteredAmount;

        if (newRemainingAdvance < 0) {
            AlertMsg("info", "Insufficient Advance Amount!", 2);
            return;
        }

        setAddAmounts({ ...addAmounts, [index]: enteredAmount });
        setRemainingAdvance(newRemainingAdvance);
    };

    const calculateTotalAddAmount = () => {
        return Object.values(addAmounts).reduce((acc, curr) => acc + Number(curr || 0), 0);
    };

    const handleAddAmount = (row, index) => {
        const addAmount = Number(addAmounts[index]) || 0;
        const totalAdded = calculateTotalAddAmount();

        if (addAmount <= 0) {
            AlertMsg("warning", "Enter a valid amount!");
            return;
        }

        if (totalAdded > HeaderData.AdvanceAmount) {
            alert(totalAdded);
            alert(HeaderData.AdvanceAmount);
            AlertMsg("info", "Total Added Amount Exceeds The Available Advance Amount.!!", 2);
            return;
        }

        setSpinning(true);
        axios.post(BASE_URL + '/SettlementEntryApi', {
            type: "SupplierSettlementEntry",
            BillNo: row.BillNo,
            SupplierId,
            Amount: addAmount,
            UserID: UserID,
        })
            .then(response => {
                AlertMsg("success", response.data.message, 2);
                SupplierDetailsLoad();
                setAddAmounts(({}))
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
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

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <h6><b>{SupplierName} Settlement Details</b></h6>
                </Divider>
                <div className='row'>
                    <div className='col-md-3 mt-2'>
                        <Text><b>Total Amount</b></Text>
                        <Input value={(HeaderData.Amount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })} disabled />
                    </div>
                    <div className='col-md-3 mt-2'>
                        <Text><b>Received Amount</b></Text>
                        <Input value={(HeaderData.ReceivedAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })} disabled />
                    </div>
                    <div className='col-md-3 mt-2'>
                        <Text><b>Balance Amount</b></Text>
                        <Input value={(HeaderData.BalanceAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })} disabled />
                    </div>
                    <div className='col-md-3 mt-2'>
                        <Text><b>Advance Amount</b></Text>
                        <Input value={(HeaderData.AdvanceAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })} disabled />
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div></div>
                    <div>
                        <Text>
                            <b>Available Advance Amount: <span className="text-primary">{remainingAdvance.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                            </b>
                        </Text>
                    </div>
                </div>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Bill No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Purchase Date</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Total Amount</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Received Amount</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Balance Amount</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Add Amount</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {SettlementData.length > 0 ? (
                                SettlementData.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>{row.BillNo}</TableCell>
                                        <TableCell>{row.PurchaseDate}</TableCell>
                                        <TableCell>{row.Amount.toLocaleString('en-IN', { currency: 'INR' })}</TableCell>
                                        <TableCell>{row.ReceivedAmount.toLocaleString('en-IN', { currency: 'INR' })}</TableCell>
                                        <TableCell>{row.BalanceAmount.toLocaleString('en-IN', { currency: 'INR' })}</TableCell>
                                        <TableCell>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <Input
                                                        placeholder="Enter Amount"
                                                        value={addAmounts[index] || ''}
                                                        onChange={(e) => {
                                                            const input = e.target.value;
                                                            const validFloat = input.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');

                                                            if (validFloat > row.BalanceAmount) {
                                                                AlertMsg("info", "The entered amount exceeds the balance amount..!!", 2);
                                                                return false;
                                                            } else {
                                                                handleAmountChange(index, validFloat);
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <Button type="primary" onClick={() => handleAddAmount(row, index)}>
                                                        <b>Add</b>
                                                    </Button>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={20} align="center">
                                        <b className='text-danger'>No Pending Bills Found.!</b>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </div>
        </>
    );
}
