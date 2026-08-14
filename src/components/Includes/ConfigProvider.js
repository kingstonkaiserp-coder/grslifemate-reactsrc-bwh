import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { message } from 'antd';
import { Backdrop, CircularProgress } from '@mui/material';
import { BASE_URL } from "../../App.js";
import axios from 'axios';

const ConfigContext = createContext({
    MainMenuShowing: {},
    ReportsMenuShowing: {}
});

export const ConfigProvider = ({ children }) => {

    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [loading, setLoading] = useState(true);

    const [MainMenuShowing, setMainMenuShowing] = useState({ Purchase: 0, Sales: 0, Inventory: 0, Payments: 0, Masters: 0, Configs: 0 });
    const [ReportsMenuShowing, setReportsMenuShowing] = useState({ Purchase: 0, Sales: 0, Inventory: 0, Payments: 0, Masters: 0, Configs: 0 });

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');
    const CompanyName = localStorage.getItem('CompanyName');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await axios.post(BASE_URL + '/CommonApi', { type: "MenuConfig", UserID: UserID });
            const menuData = response.data?.message;

            setMainMenuShowing({
                Purchase: menuData.DashBoard.Purchase || 0,
                Sales: menuData.DashBoard.Sales || 0,
                Inventory: menuData.DashBoard.Inventory || 0,
                Payments: menuData.DashBoard.Payments || 0,
                Masters: menuData.DashBoard.Masters || 0,
                Configs: menuData.DashBoard.Configs || 0,
            });
            setReportsMenuShowing({
                Purchase: menuData.Report.Purchase || 0,
                Sales: menuData.Report.Sales || 0,
                Inventory: menuData.Report.Inventory || 0,
                Payments: menuData.Report.Payments || 0,
                Masters: menuData.Report.Masters || 0,
                Configs: menuData.Report.Configs || 0,
            });

        } catch (error) {
           AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);;
        } finally {
            setLoading(false);
        }
    };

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
            <ConfigContext.Provider value={{ MainMenuShowing, ReportsMenuShowing }}>
                {children}
            </ConfigContext.Provider>
        </>
    );
};

export const useConfig = () => {
    return useContext(ConfigContext);
};
