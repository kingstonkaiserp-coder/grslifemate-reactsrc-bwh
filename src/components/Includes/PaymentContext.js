import React, { createContext, useState, useContext } from "react";

const PaymentContext = createContext();

export const PaymentProvider = ({ children }) => {
    const [paymentRows, setPaymentRows] = useState([
        { key: 1, PaymentType: "Credit", BankName: null, TransactionID: null, ChequeDate: null, ChequeNo: null, Amount: null }
    ]);

    const totalEnteredAmount = paymentRows.reduce((sum, row) => sum + (parseFloat(row.Amount) || 0), 0);

    return (
        <PaymentContext.Provider value={{ paymentRows, setPaymentRows, totalEnteredAmount }}>
            {children}
        </PaymentContext.Provider>
    );
};

export const usePayment = () => useContext(PaymentContext);
