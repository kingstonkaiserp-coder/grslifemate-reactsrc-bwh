import React, { useEffect, useState } from 'react';
import { Select, Input, Button, DatePicker, message, Typography } from "antd";
import { PlusCircleOutlined, DeleteOutlined } from "@ant-design/icons";
import { Backdrop, CircularProgress } from '@mui/material';
import moment from "moment";
import axios from 'axios';
import { BASE_URL } from "../../App.js";
import { usePayment } from "./PaymentContext";

const { Text } = Typography;
const { Option } = Select;

const PaymentForm = ({ TotalAmount, BillType, CashBlock }) => {
    const [messageApi, contextHolder] = message.useMessage();
    const { paymentRows, setPaymentRows } = usePayment();
    const [BankList, setBankList] = useState([]);
    const [spinning, setSpinning] = React.useState(false);
    const [rowID, setRowID] = useState(1);

    const totalEnteredAmount = paymentRows.reduce((sum, row) => sum + (parseFloat(row.Amount) || 0), 0);
    const balanceAmount = TotalAmount - totalEnteredAmount;

    useEffect(() => {
        const amount = Number(TotalAmount) || 0;

        setPaymentRows(prevRows => {
            let paymentType;
            if (CashBlock) {
                paymentType = BillType === "CASH_BILL" ? "Bank" : "Credit";
            } else {
                paymentType = BillType === "CASH_BILL" ? "Cash" : "Credit";
            }

            if (amount === 0) {
                return [{ key: rowID, PaymentType: paymentType, BankName: null, TransactionID: null, ChequeDate: null, ChequeNo: null, Amount: "0.00" }];
            }

            if (prevRows.length === 0) {
                return [{ key: rowID, PaymentType: paymentType, BankName: null, TransactionID: null, ChequeDate: null, ChequeNo: null, Amount: amount.toFixed(2) }];
            }

            const rowsExceptLast = prevRows.slice(0, -1);
            const enteredAmount = rowsExceptLast.reduce((sum, row) => sum + (parseFloat(row.Amount) || 0), 0);
            let remainingAmount = amount - enteredAmount;
            let updatedRows = [...rowsExceptLast];
            if (remainingAmount > 0) {
                const lastRow = prevRows[prevRows.length - 1];
                updatedRows.push({
                    ...lastRow,
                    PaymentType: paymentType,
                    Amount: remainingAmount.toFixed(2)
                });
            }

            let total = updatedRows.reduce((sum, row) => sum + (parseFloat(row.Amount) || 0), 0);
            let overAmount = total - amount;

            for (let i = updatedRows.length - 1; i >= 0 && overAmount > 0; i--) {
                let rowAmount = parseFloat(updatedRows[i].Amount) || 0;

                if (rowAmount <= overAmount) {
                    overAmount -= rowAmount;
                    updatedRows.splice(i, 1);
                } else {
                    updatedRows[i].Amount = (rowAmount - overAmount).toFixed(2);
                    overAmount = 0;
                }
            }

            return updatedRows;
        });
    }, [TotalAmount, setPaymentRows, BillType, CashBlock]);

    const paymentOptions =
        BillType === "CASH_BILL"
            ? CashBlock
                ? [
                    { value: "Bank", label: "Bank" },
                    { value: "Cheque", label: "Cheque" }
                ]
                : [
                    { value: "Cash", label: "Cash" },
                    { value: "Bank", label: "Bank" },
                    { value: "Cheque", label: "Cheque" }
                ]
            : CashBlock
                ? [
                    { value: "Bank", label: "Bank" },
                    { value: "Credit", label: "Credit" },
                    { value: "Cheque", label: "Cheque" }
                ]
                : [
                    { value: "Cash", label: "Cash" },
                    { value: "Bank", label: "Bank" },
                    { value: "Credit", label: "Credit" },
                    { value: "Cheque", label: "Cheque" }
                ];




    const PaymentTypeChange = (value) => {
        if (value === "Bank") {
            setSpinning(true);
            const datas = { type: "BankList" };
            axios.post(BASE_URL + '/CommonApi', datas)
                .then(response => {
                    setBankList(response.data.message);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        }
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const handleAddRow = () => {
        const remainingAmount = TotalAmount - totalEnteredAmount;
        const paymentType = BillType === "CASH_BILL" ? "Cash" : "Credit";

        if (remainingAmount <= 0) {
            messageApi.open({
                type: "warning",
                content: "No balance remaining to add a new row.",
                duration: 2,
            });
            return;
        }

        setRowID(prevID => prevID + 1);
        setPaymentRows(prevRows => [
            ...prevRows,
            {
                key: rowID + 1,
                PaymentType: paymentType,
                BankName: null,
                TransactionID: null,
                ChequeDate: null,
                ChequeNo: null,
                Amount: remainingAmount.toFixed(2),
            }
        ]);
    };

    const handleRemoveRow = (key) => {
        setPaymentRows(prevRows => {
            if (prevRows.length <= 1) return prevRows;

            const removedRow = prevRows.find(row => row.key === key);
            const remainingRows = prevRows.filter(row => row.key !== key);

            if (remainingRows.length === 1) {
                remainingRows[0].Amount = (Number(TotalAmount) || 0).toFixed(2);
            } else {
                const lastIndex = remainingRows.length - 1;
                const removedAmount = parseFloat(removedRow?.Amount) || 0;
                const currentLastAmount = parseFloat(remainingRows[lastIndex].Amount) || 0;
                const newAmount = currentLastAmount + removedAmount;
                const cappedAmount = Math.min(newAmount, Number(TotalAmount));
                remainingRows[lastIndex].Amount = cappedAmount.toFixed(2);
            }

            return remainingRows;
        });
    };

    const handleChange = (key, field, value) => {
        setPaymentRows(prevRows => {
            const updatedRows = prevRows.map(row => (
                row.key === key ? { ...row, [field]: value } : row
            ));

            if (field === "Amount" && updatedRows.length > 1) {
                const lastIndex = updatedRows.length - 1;
                const changedIndex = updatedRows.findIndex(row => row.key === key);

                if (changedIndex !== lastIndex) {
                    const totalBeforeLast = updatedRows.slice(0, lastIndex)
                        .reduce((sum, row) => sum + (parseFloat(row.Amount) || 0), 0);
                    const newLastAmount = (TotalAmount - totalBeforeLast).toFixed(2);
                    updatedRows[lastIndex].Amount = newLastAmount;
                }
            }

            return updatedRows;
        });
    };


    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>
            <div>
                {paymentRows.map((record, index) => (
                    <div className='row' key={record.key}>
                        <div className="col-md-3 col-6 mt-2">
                            <Text>Payment Type</Text>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Payment Type"
                                value={record.PaymentType}
                                onChange={(value) => {
                                    handleChange(record.key, "PaymentType", value);
                                    PaymentTypeChange(value);
                                }}
                                options={paymentOptions}
                            />
                        </div>

                        {record.PaymentType === "Bank" && (
                            <>
                                <div className="col-md-3 col-6 mt-2">
                                    <Text>Bank Name</Text>
                                    <Select
                                        style={{ width: '100%' }}
                                        placeholder="Bank Name"
                                        showSearch
                                        optionFilterProp="label"
                                        value={record.BankName}
                                        onChange={(value) => handleChange(record.key, "BankName", value)}
                                    >
                                        {BankList?.map((row) => (
                                            <Option key={row.Value} value={row.Value} label={row.Label}>
                                                {row.Label}
                                            </Option>
                                        ))}
                                    </Select>
                                </div>
                                <div className="col-md-3 col-6 mt-2">
                                    <Text>Transaction ID</Text>
                                    <Input
                                        placeholder="Transaction ID"
                                        value={record.TransactionID}
                                        onChange={(e) => handleChange(record.key, "TransactionID", e.target.value)}
                                    />
                                </div>
                            </>
                        )}

                        {record.PaymentType === "Cheque" && (
                            <>
                                <div className="col-md-3 col-6 mt-2">
                                    <Text>Cheque No</Text>
                                    <Input
                                        placeholder="Cheque No"
                                        value={record.ChequeNo}
                                        onChange={(e) => handleChange(record.key, "ChequeNo", e.target.value)}
                                    />
                                </div>
                                <div className="col-md-3 col-6 mt-2">
                                    <Text>Cheque Date</Text>
                                    <DatePicker
                                        placeholder="Cheque Date"
                                        value={record.ChequeDate ? moment(record.ChequeDate) : null}
                                        onChange={(date) => handleChange(record.key, "ChequeDate", date ? date.format("YYYY-MM-DD") : null)}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </>
                        )}

                        <div className="col-md-3 col-6 mt-2">
                            <Text>Amount</Text><br />
                            <Input
                                placeholder="Amount"
                                value={record.Amount}
                                onChange={(e) => {
                                    const input = e.target.value;
                                    const validFloat = input.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
                                    handleChange(record.key, "Amount", validFloat);
                                }}
                                style={{ width: "82%" }}
                            />
                            {index === paymentRows.length - 1 ? (
                                <Button type="link" onClick={handleAddRow} icon={<PlusCircleOutlined style={{ color: "green", fontSize: "18px" }} />} />
                            ) : (
                                <Button type="link" onClick={() => handleRemoveRow(record.key)} icon={<DeleteOutlined style={{ color: "red", fontSize: "18px" }} />} />
                            )}
                        </div>
                    </div>
                ))}
                <div className="row">
                    <div className="col-md-3 col-4 mt-2">
                        <Text strong>Total Amount: ₹{TotalAmount}</Text>
                    </div>
                    <div className="col-md-3 col-4 mt-2">
                        <Text strong>Entered Amount: ₹{(totalEnteredAmount || 0).toFixed(2)}</Text>
                    </div>
                    <div className="col-md-3 col-4 mt-2">
                        <Text strong>Balance Amount: ₹{(balanceAmount || 0).toFixed(2)}</Text>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PaymentForm;
