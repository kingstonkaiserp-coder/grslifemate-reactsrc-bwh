import React, { createContext, useContext, useEffect, useState } from 'react';
import { message } from 'antd';
import { Backdrop, CircularProgress } from '@mui/material';
import { BASE_URL } from "../../App.js";
import axios from 'axios';
import Swal from 'sweetalert2';


const SubscriptionContext = createContext();
export const useSubscription = () => useContext(SubscriptionContext);

export const SubscriptionProvider = ({ children }) => {

    const [messageApi, contextHolder] = message.useMessage();
    const [loading, setLoading] = useState(true);

    const [remainingDays, setRemainingDays] = useState(null);
    const isExpired = remainingDays <= 0;

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await axios.post(BASE_URL + '/CommonApi', { type: "subscriptionValidation" });
            const ExpireDate = response.data?.message;

            if (!ExpireDate) throw new Error("Invalid expiry date received");

            const decodedDateStr = atob(ExpireDate);
            const expiryDate = new Date(decodedDateStr);

            if (isNaN(expiryDate)) throw new Error("Decoded expiry date is not valid");

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            expiryDate.setHours(0, 0, 0, 0);

            const diffTime = expiryDate - today;
            const EXP_DATE = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            setRemainingDays(EXP_DATE);

        } catch (error) {
            AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
        } finally {
            setLoading(false);
        }

    };

    useEffect(() => {
        if (remainingDays == null) return;

        const alertDays = [30, 20, 15, 10, 5, 4, 3, 2, 1];

        if (alertDays.includes(remainingDays)) {
            Swal.fire({
                icon: "info",
                text: `Your subscription expires in ${remainingDays} day${remainingDays > 1 ? 's' : ''}.`
            });
        } else if (remainingDays === 0 || remainingDays <= 0) {
            Swal.fire({
                title: "<strong>Subscription Expired</strong>",
                html: `
                    <p style="font-size: 16px; margin-bottom: 10px;">
                        Your subscription has expired.
                    </p>
                    <p style="font-size: 14px; color: #555;">
                        Please contact <b>GR SYSTEMS</b> to renew.
                    </p>
                `,
                icon: "warning",
                iconColor: "#f27474",
                confirmButtonColor: "#3085d6",
                background: "#fefefe",
                allowOutsideClick: false,
            });

            localStorage.clear();
        }
    }, [remainingDays]);


    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    if (loading) {
        return (
            <>
                {contextHolder}
                <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={true}>
                    <CircularProgress color="inherit" />
                </Backdrop>
            </>
        );
    }

    return (
        <>
            {contextHolder}
            <SubscriptionContext.Provider value={{ isExpired, remainingDays }}>
                {children}
            </SubscriptionContext.Provider>
        </>
    );
};
