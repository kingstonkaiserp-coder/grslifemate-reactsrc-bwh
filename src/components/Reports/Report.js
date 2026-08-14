import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Stack } from '@mui/material';
import { Backdrop, Paper, CircularProgress } from '@mui/material';
import { Divider, message, } from 'antd';
import { styled } from '@mui/material/styles';
import axios from 'axios';

import {
    ShoppingCart as ShoppingCartIcon,
    ShoppingCartCheckout as ShoppingCartCheckoutIcon,
    Replay as ReplayIcon,
    Warehouse as WarehouseIcon,
    AccountBalanceWallet as AccountBalanceWalletIcon,
    SwapHoriz as SwapHorizIcon,
    HistoryToggleOff as HistoryToggleOffIcon,
    Tune as TuneIcon,
    Payments as PaymentsIcon,
    PeopleAlt as PeopleAltIcon,
    FaceRetouchingNatural as FaceRetouchingNaturalIcon,
    Receipt as ReceiptIcon,
    MonetizationOn as MonetizationOnIcon,
    Money as MoneyIcon,
    AllInbox as AllInboxIcon,
    SettingsSuggest as SettingsSuggestIcon,
    AccountBalance as AccountBalanceIcon,
    DynamicFeed as DynamicFeedIcon,
    AutoStories as AutoStoriesIcon,
    MenuBook as MenuBookIcon,
} from '@mui/icons-material';

import { useConfig } from "../Includes/ConfigProvider";

const Item = styled(Paper)(({ theme }) => ({
    backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)',
    color: 'white',
    ...theme.typography.body2,
    padding: theme.spacing(3),
    textAlign: 'center',
    flexGrow: 1,
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
    transition: 'transform 0.3s, box-shadow 0.3s, background 0.3s',
    cursor: 'pointer',

    '&:hover': {
        transform: 'translateY(-6px)',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)',
        backgroundImage: 'linear-gradient(90deg, #3bd1d3, #7b81ec)',
    },
}));

export default function Report() {

    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);

    const [SelectedReportType, setSelectedReportType] = React.useState(false);

    const config = useConfig();
    const { ReportsMenuShowing } = config;


    return (
        <>
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className='m-4'>
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Reports</b></h6>
                    </b>
                </Divider>
                <Stack spacing={{ xs: 1, sm: 2 }} direction="row" useFlexGap sx={{ flexWrap: 'wrap' }} >
                    {ReportsMenuShowing.Purchase === 1 && (
                        <>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedReportType('PurchaseReport')}>
                                <ShoppingCartIcon />&nbsp;<b>Purchase Report</b>
                            </Item>
                        </>
                    )}
                    {ReportsMenuShowing.Sales === 1 && (
                        <>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedReportType('SalesReport')}>
                                <ShoppingCartCheckoutIcon />&nbsp;<b>Sales Report</b>
                            </Item>
                        </>
                    )}
                    {ReportsMenuShowing.Inventory === 1 && (
                        <>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedReportType('InventoryReport')}>
                                <WarehouseIcon />&nbsp;<b>Inventory Report</b>
                            </Item>
                        </>
                    )}
                    {ReportsMenuShowing.Payments === 1 && (
                        <>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedReportType('AccountsAndFinance')}>
                                <MoneyIcon />&nbsp;<b>Accounts and Finance</b>
                            </Item>
                        </>
                    )}
                </Stack>

                {SelectedReportType === "PurchaseReport" && (
                    <>
                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Purchase Reports</b></Divider>
                        <Stack spacing={{ xs: 1, sm: 2 }} direction="row" useFlexGap sx={{ flexWrap: 'wrap' }} >
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/PurchaseReport')}>
                                <b>Common</b>
                            </Item>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/P_ItemWiseReport')}>
                                <b>Item Wise</b>
                            </Item>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/P_SupplierWiseReport')}>
                                <b>Supplier wise</b>
                            </Item>
                        </Stack>
                    </>
                )}

                {SelectedReportType === "SalesReport" && (
                    <>
                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Sales Reports</b></Divider>
                        <Stack spacing={{ xs: 1, sm: 2 }} direction="row" useFlexGap sx={{ flexWrap: 'wrap' }} >
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SalesReport')}>
                                <b>Sale</b>
                            </Item>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/S_ItemWiseReport')}>
                                <b>Item Wise</b>
                            </Item>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/GodownPassReport')}>
                                <b>Godown Pass Report</b>
                            </Item>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/MobileNoWiseReport')}>
                                <b>Mobile Number wise Report</b>
                            </Item>
                            {/* <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SalesReport')}>
                                <b>Daily Item Wise Sales Report</b>
                            </Item> */}
                        </Stack>
                    </>
                )}

                {SelectedReportType === "InventoryReport" && (
                    <>
                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Stock Reports</b></Divider>
                        <Stack spacing={{ xs: 1, sm: 2 }} direction="row" useFlexGap sx={{ flexWrap: 'wrap' }} >
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/StockReport')}>
                                <TuneIcon /><b>Stock Report</b>
                            </Item>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/StockAdjustmentReport')}>
                                <TuneIcon /><b>Stock Adjustment</b>
                            </Item>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/StockTransferReport')}>
                                <SwapHorizIcon />&nbsp;<b>Stock Transfer</b>
                            </Item>
                        </Stack>
                    </>
                )}

                {SelectedReportType === "AccountsAndFinance" && (
                    <>
                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Accounts And Finance Reports</b></Divider>
                        <Stack spacing={{ xs: 1, sm: 2 }} direction="row" useFlexGap sx={{ flexWrap: 'wrap' }} >
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/LedgerReport')}>
                                <AllInboxIcon /><b>Ledger Report</b>
                            </Item>

                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/GJVReport')}>
                                <AutoStoriesIcon /><b>GJV Report</b>
                            </Item>

                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/DebitNoteReport')}>
                                <ReceiptIcon />&nbsp;<b>Debit Note Report</b>
                            </Item>

                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CreditNoteReport')}>
                                <ReceiptIcon />&nbsp;<b>Credit Note Report</b>
                            </Item>

                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SupplierSettlementReport')}>
                                <PeopleAltIcon />&nbsp;<b>Supplier Settlement Report</b>
                            </Item>

                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CustomerCollectionReport')}>
                                <FaceRetouchingNaturalIcon />&nbsp;<b>Customer Collection Report</b>
                            </Item>

                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/PaymentCollectionReport')}>
                                <ReceiptIcon />&nbsp;<b>Payment Collection Report</b>
                            </Item>

                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/GSTReport')}>
                                <MonetizationOnIcon />&nbsp;<b>GST Report</b>
                            </Item>

                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CashHandOverReport')}>
                                <AccountBalanceIcon />&nbsp;<b>Cash Handover Report</b>
                            </Item>

                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CommonAccountsReports')}>
                                <MenuBookIcon /><b> Common Accounts Report</b>
                            </Item>
                        </Stack>
                    </>
                )}

                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Transaction Reports</b></Divider>
                <Stack spacing={{ xs: 1, sm: 2 }} direction="row" useFlexGap sx={{ flexWrap: 'wrap' }} >
                    {(ReportsMenuShowing.Purchase === 1 || ReportsMenuShowing.Sales === 1) && (
                        <>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/ItemTransactionReport')}>
                                <HistoryToggleOffIcon />&nbsp;<b>Item Transaction</b>
                            </Item>
                        </>
                    )}
                    {ReportsMenuShowing.Payments === 1 && (
                        <>
                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/PaymentTransactionReport')}>
                                <AccountBalanceWalletIcon />&nbsp;<b>Payment Transaction</b>
                            </Item>
                        </>
                    )}
                </Stack>

                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Config's Reports</b></Divider>
                <Stack spacing={{ xs: 1, sm: 2 }} direction="row" useFlexGap sx={{ flexWrap: 'wrap' }} >
                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/ConfigReports')}>
                        <SettingsSuggestIcon />&nbsp;<b>Config's Report</b>
                    </Item>
                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CommonReports')}>
                        <DynamicFeedIcon />&nbsp;<b>Common Reports</b>
                    </Item>
                </Stack>

                {/* {ReportsMenuShowing.Payments === 1 && (
                    <>
                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Payments Reports</b></Divider>
                        <Stack spacing={{ xs: 1, sm: 2 }} direction="row" useFlexGap sx={{ flexWrap: 'wrap' }} >

                        </Stack>
                    </>
                )} */}
            </div>
        </>
    );
};