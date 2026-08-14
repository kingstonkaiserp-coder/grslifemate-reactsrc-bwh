import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Box, Grid, Paper, Typography, Avatar } from '@mui/material';
import { message, Spin } from 'antd';
import 'antd/dist/reset.css';
import axios from 'axios';
import { BASE_URL } from '../../App';


import {
    Assessment as ReportIcon,
    FormatListBulleted as NonSerialNoIcon,
    FormatListNumbered as SerialNoWiseIcon,
    FactCheck as BatchWiseIcon,
    AddCircle as AddCircleIcon,
    RemoveCircle as RemoveCircleIcon,
    ShoppingCart as ShoppingCartIcon,
    AssignmentTurnedIn as AssignmentTurnedInIcon,
    PointOfSale as PointOfSaleIcon,
    PersonAddAlt as PersonAddAltIcon,
    LocationOn as LocationOnIcon,
    FactCheck as FactCheckIcon,
    PeopleAlt as PeopleAltIcon,
    ShoppingCartCheckout as ShoppingCartCheckoutIcon,
    Replay as ReplayIcon,
    Warehouse as WarehouseIcon,
    SwapHoriz as SwapHorizIcon,
    NextPlan as NextPlanIcon,
    OfflinePin as OfflinePinIcon,
    AddTask as AddTaskIcon,
    PriceChange as PriceChangeIcon,
    Payments as PaymentsIcon,
    FaceRetouchingNatural as FaceRetouchingNaturalIcon,
    ReceiptLong as ReceiptLongIcon,
    AccountBalanceWallet as AccountBalanceWalletIcon,
    AssuredWorkload as AssuredWorkloadIcon,
    DisplaySettings as DisplaySettingsIcon,
    VerticalSplit as VerticalSplitIcon,
    AssignmentReturn as AssignmentReturnIcon,
    Widgets as WidgetsIcon,
    Receipt as ReceiptIcon,
    Inventory as InventoryIcon,
    Ballot as BallotIcon,
    ListAlt as ListAltIcon,
    Money as MoneyIcon,
    Newspaper as NewspaperIcon,
} from '@mui/icons-material';



const DashboardCards = () => {
    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [ShowLoader, setShowLoader] = React.useState(false);
    const [ListData, setListData] = React.useState([]);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        DataLoadFunction();
    }, []);

    const DataLoadFunction = () => {
        setShowLoader(true);
        const datas = { type: "DashBoardCountLoad" };

        axios.post(BASE_URL + '/DashboardApi', datas)
            .then(response => {
                setListData(response.data.message[0]);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setShowLoader(false);
            });
    };

    const cardData = [
        {
            icon: <ShoppingCartIcon fontSize="medium" />,
            title: 'Today Purchase',
            value: '₹'+(ListData.TodayPurchase || 0).toFixed(2),
            subtitle: `Total Purchase: ₹${(ListData.OverAllPurchase || 0).toFixed(2)}`,
            gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            subtitleColor: 'green',
            path: '/PurchaseReport',
        },
        {
            icon: <PointOfSaleIcon fontSize="medium" />,
            title: "Today Sales",
            value: '₹'+(ListData.TodaySales || 0).toFixed(2),
            subtitle: `Total Sales: ₹${(ListData.OverAllSales || 0).toFixed(2)}`,
            gradient: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)',
            subtitleColor: 'green',
            path: '/SalesReport',
        },
        {
            icon: <WarehouseIcon fontSize="medium" />,
            title: 'New Item',
            value: (ListData.TodayItem || 0),
            subtitle: `Total Items: ${(ListData.OverAllItem || 0)}`,
            gradient: 'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)',
            subtitleColor: 'green',
            path: '/StockReport',
        },
        {
            icon: <PaymentsIcon fontSize="medium" />,
            title: 'Today Collection',
            value: '₹'+(ListData.TodayPayments || 0).toFixed(2),
            subtitle: `Total Collection: ₹${(ListData.OverAllPayments || 0).toFixed(2)}`,
            gradient: 'linear-gradient(135deg, #ff758c 0%, #ff7eb3 100%)',
            subtitleColor: 'green',
            path: '/PaymentTransactionReport',
        },
    ];

    return (
        <>
            {contextHolder}
            <Grid container spacing={3}>
                {cardData.map((card, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index} onClick={() => { navigate(card.path) }}>
                        <Paper
                            elevation={3}
                            sx={{
                                p: 3,
                                borderRadius: 4,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                transition: '0.3s',
                                '&:hover': {
                                    boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
                                    transform: 'translateY(-5px)',
                                },
                            }}
                        >
                            <Avatar sx={{ background: card.gradient, width: 56, height: 56, boxShadow: '0 4px 10px rgba(0,0,0,0.5)', }} >
                                {card.icon}
                            </Avatar>

                            <Box>
                                <Typography variant="subtitle2" color="textSecondary">
                                    {card.title}
                                </Typography>
                                <Typography variant="h6" fontWeight="bold">
                                    {card.value}
                                </Typography>
                                <Typography variant="body2" color={card.subtitleColor}>
                                    {card.subtitle}
                                </Typography>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>
        </>
    );
};

export default DashboardCards;
