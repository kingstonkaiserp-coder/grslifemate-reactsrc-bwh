import React, { useEffect, useState } from "react";
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import "bootstrap/dist/css/bootstrap.css";

// COMMON MODULES IMPORTS
import Login from "./components/Login";
import AppBar from "./components/AppBar";
import Breadcrumbs from "./components/Breadcrumbs";
import Dashboard from "./components/Dashboard";
import BillPrint from "./components/BillPrint";
import Forbidden from "./components/Forbidden.js";
import Adashboard from "./components/Adashboard.js";

import DynamicSelectBox from "./components/Includes/DynamicSelectBox.js";

// STOCK MODULES IMPORTS
import NonSerialNo from "./components/StockAdjustment/NonSerialNo";
import BatchWise from "./components/StockAdjustment/BatchWise";
import SerialNoWise from "./components/StockAdjustment/SerialNoWise";
import TransferApprove from "./components/StockAdjustment/TransferApprove";
import TransferRequest from "./components/StockAdjustment/TransferRequest";
import SelfTransfer from "./components/StockAdjustment/SelfTransfer";

// PURCHASE MODULES IMPORTS
import PurchaseOrder from "./components/Purchase/PurchaseOrder";
import PurchaseOrderCreate from "./components/Purchase/PurchaseOrderCreate";
import PurchaseEntry from "./components/Purchase/PurchaseEntry";
import PurchaseReturn from "./components/Purchase/PurchaseReturn";
import PurchaseReturnEntry from "./components/Purchase/PurchaseReturnEntry";

// SALES MODULES IMPORTS
import SalesBills from "./components/Sales/SalesBills";
import SalesEntry from "./components/Sales/SalesEntry";
import SalesEntry_New from "./components/Sales/SalesEntry_new";
import SalesEntry_Final from "./components/Sales/SalesEntry_Final";
// import SalesEntry_New from "./components/Sales/SalesEntry_Demo";
import SalesEntry_Edit from "./components/Sales/SalesEntry_edit";
import SalesReturn from "./components/Sales/SalesReturn";
import SalesReturnEntry from "./components/Sales/SalesReturnEntry";
import OpenSalesReturn from "./components/Sales/OpenSalesReturn";
import GodownPassCreate from "./components/Sales/GodownPassCreate";

// ACCOUNTS MODULE IMPORTS
import GJV from "./components/Accounts/GJV";
import BRV from "./components/Accounts/BRV";
import BPV from "./components/Accounts/BPV";
import CRV from "./components/Accounts/CRV";
import CPV from "./components/Accounts/CPV";
import CreditNote from "./components/Accounts/CreditNote";
import DebitNote from "./components/Accounts/DebitNote";

// SETTLEMENTS MODULES IMPORTS
import SupplierSettlement from "./components/Settlement/SupplierSettlement";
import SupplierSettlementEntry from "./components/Settlement/SupplierSettlementEntry";
import CustomerCollection from "./components/Settlement/CustomerCollection";
import CustomerCollectionEntry from "./components/Settlement/CustomerCollectionEntry";
import PaymentReceiptsIndex from "./components/Settlement/PaymentReceiptsIndex";
import CashHandOver from "./components/Settlement/CashHandOver";

// REPORTS MODULES IMPORTS
import Report from "./components/Reports/Report";
import LedgerReport from "./components/Reports/AccountsReport/LedgerReport";
import GSTReport from "./components/Reports/GSTReport";
import StockReport from "./components/Reports/StockReport";
import StockAdjustmentReport from "./components/Reports/StockAdjustmentReport";
import StockTransferReport from "./components/Reports/StockTransferReport";
import StockTransferReportView from "./components/Reports/StockTransferReportView";
import PurchaseReport from "./components/Reports/PurchaseReport/PurchaseReport";
import PurchaseReportView from "./components/Reports/PurchaseReport/PurchaseReportView";
import PurchaseReturnReportView from "./components/Reports/PurchaseReport/PurchaseReturnReportView";
import POReportView from "./components/Reports/PurchaseReport/POReportView";
import P_SupplierWiseReport from "./components/Reports/PurchaseReport/SupplierWiseReport";
import P_ItemWiseReport from "./components/Reports/PurchaseReport/ItemWiseReport";
import S_ItemWiseReport from "./components/Reports/SalesReport/ItemWiseSales";
import ItemTransactionReport from "./components/Reports/ItemTransactionReport";
import PaymentTransactionReport from "./components/Reports/PaymentTransactionReport";
import CustomerCollectionReport from "./components/Reports/CustomerCollectionReport";
import SupplierSettlementReport from "./components/Reports/SupplierSettlementReport";
import PaymentCollectionReport from "./components/Reports/PaymentCollectionReport";
import GodownPassReport from "./components/Reports/SalesReport/GodownPassReport";
import SalesReport from "./components/Reports/SalesReport/SalesReport";
import SalesReportView from "./components/Reports/SalesReport/SalesReportView";
import SalesReturnReportView from "./components/Reports/SalesReport/SalesReturnReportView";
import MobileNoWiseReport from "./components/Reports/SalesReport/MobileNoWiseReport.js";
import ConfigReports from "./components/Reports/ConfigReports/ConfigReports";
import CommonReports from "./components/Reports/CommonReports";
import CashHandOverReport from "./components/Reports/AccountsReport/CashHandOverReport";
import GJVReport from "./components/Reports/AccountsReport/GJVReport";
import DebitNoteReport from "./components/Reports/AccountsReport/DebitNoteReport";
import CreditNoteReport from "./components/Reports/AccountsReport/CreditNoteReport";
import CommonAccountsReports from "./components/Reports/AccountsReport/CommonAccountsReports";

// MASTER MODULES IMPORTS
import Bank from "./components/Masters/Bank";
import Customer from "./components/Masters/Customer";
import Location from "./components/Masters/Location";
import AddLocation from "./components/Masters/AddLocation";
import UserCreate from "./components/Masters/UserCreate";
import AddUser from "./components/Masters/AddUser";
import Items from "./components/Masters/Item";
import Supplier from "./components/Masters/Supplier";
import PriceUpdate from "./components/Masters/PriceUpdate";
import ItemMapping from "./components/Masters/SupplierItemMapping";
import BoxQTYUpdate from "./components/Masters/BoxQTYUpdate";
import GodownPassMapping from "./components/Masters/GodownPassMapping";
import MailConfig from "./components/Masters/MailConfig";
import AccountGroupMaster from "./components/Masters/AccountGroupMaster";
import AccountLedgerMaster from "./components/Masters/AccountLedgerMaster";
import UOMMapping from "./components/Masters/UOMMapping.js";
import UOMMaster from "./components/Masters/UOMMaster.js";
import GSTMaster from "./components/Masters/GSTMaster.js";
import Branchcreate from "./components/Branch_Create/Branch_Create.js";
import LoginLogs from "./components/Masters/LoginLogs";

// INCLUDES
import { PaymentProvider } from "./components/Includes/PaymentContext";
import { ConfigProvider } from "./components/Includes/ConfigProvider";
import { SubscriptionProvider } from './components/Includes/SubscriptionContext';
import SubscriptionProtectedRoutes from './components/Includes/ProtectedRoute';


// export const BASE_URL = 'http://192.168.1.101/SYM_TRADERS/public/api';
// export const IMG_BASE_URL = 'http://192.168.1.101/SYM_TRADERS/storage/app/public/';

// export const BASE_URL = 'https://apps.grssuite.com/GRSSHOP/SYM_TRADERS/public/api';
// export const IMG_BASE_URL = 'https://apps.grssuite.com/GRSSHOP/SYM_TRADERS/storage/app/public/';
// export const NEW_WINDOW_BASE_URL = '/GRSSHOP/SYM/TRADERS/#/';

export const BASE_URL = 'https://apps.grssuite.com/GRSSHOP/SYM_AGENCIES/public/api';
export const IMG_BASE_URL = 'https://apps.grssuite.com/GRSSHOP/SYM_AGENCIES/storage/app/public/';
export const NEW_WINDOW_BASE_URL = '/GRSSHOP/SYM/AGENCIES/#/';


//export const BASE_URL = 'http://127.0.0.1:8000/api';
//export const IMG_BASE_URL = 'http://127.0.0.1:8001/storage/app/public/';
//export const NEW_WINDOW_BASE_URL = '/GRSSHOP/SYM/AGENCIES/#/';

// export const BASE_URL = 'https://apps.grssuite.com/GRSSHOP/SYM_ESTIMATES/public/api';
// export const IMG_BASE_URL = 'https://apps.grssuite.com/GRSSHOP/SYM_ESTIMATES/storage/app/public/';
// export const NEW_WINDOW_BASE_URL = '/GRSSHOP/SYM/ESTIMATE/#/';

// export const BASE_URL = 'https://apps.grssuite.com/GRSSHOP/GRSSHOPLARAVEL/public/api';
// export const IMG_BASE_URL = 'https://apps.grssuite.com/GRSSHOP/GRSSHOPLARAVEL/storage/app/public/';

// export const BASE_URL = 'https://apps.grssuite.com/GRSSHOP/DEMO_LARAVEL/public/api';
// export const IMG_BASE_URL = 'https://apps.grssuite.com/GRSSHOP/DEMO_LARAVEL/storage/app/public/';


function App() {

  const [showEmoji, setShowEmoji] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleRightClick = (e) => {
    e.preventDefault();
    // setPosition({ x: e.clientX, y: e.clientY });
    // setShowEmoji(true);
    // setTimeout(() => {
    //   setShowEmoji(false);
    // }, 2000);
  };

  useEffect(() => {
    document.addEventListener("contextmenu", handleRightClick);
    return () => {
      document.removeEventListener("contextmenu", handleRightClick);
    };
  }, []);

  // useEffect(() => {
  //     // Request permission
  //     Notification.requestPermission().then(permission => {
  //       if (permission === "granted") {
  //         getToken(messaging, {
  //           vapidKey: "BNrQjXkPF0YGAlTfwfjkWA1Olx5au_0sZ4d8SHUe2KRMUmSKqhOu9Z6d5OwcdOaxiD3lQIvXLgF4hHE9-q9kbbI",
  //         }).then(currentToken => {
  //           if (currentToken) {
  //             console.log("FCM Token:", currentToken);
  //           } else {
  //             console.log("No registration token available.");
  //           }
  //         }).catch(err => {
  //           console.log("An error occurred while retrieving token. ", err);
  //         });
  //       }
  //     });

  //     onMessage(messaging, (payload) => {
  //       console.log("Message received in foreground: ", payload);
  //       alert(payload.notification.title + ": " + payload.notification.body);
  //     });
  //   }, []);

  const UserType = localStorage.getItem('UserType');

  return (
    <>
      {/* {showEmoji && (
        <div
          className="emoji"
          style={{
            left: position.x,
            top: position.y,
            position: 'absolute',
          }}
        >
          &#129327;
        </div>
      )} */}
      <PaymentProvider>
        <Router basename="/">
          <Routes>
            <Route path="/" element={<Login />} />

            {UserType + "Admin" === "AdmiNAdmin" && (
              <Route path="/aasmkaa" element={
                <>
                  <AppBar />
                  <Breadcrumbs />
                  <Adashboard />
                </>
              } />
            )}
            <Route path="/Forbidden" element={<Forbidden />} />
            <Route
              path="/*"
              element={
                <SubscriptionProvider>
                  <SubscriptionProtectedRoutes>
                    <ConfigProvider>
                      <AppBar />
                      <Breadcrumbs />
                      <ProtectedRoutes />
                    </ConfigProvider>
                  </SubscriptionProtectedRoutes>
                </SubscriptionProvider>
              }
            />
          </Routes>
        </Router>
      </PaymentProvider>
    </>
  );
}

const ProtectedRoutes = () => {
  return (
    <Routes>
      <Route path="/Dashboard" element={<Dashboard />} />
      <Route path="/BillPrint" element={<BillPrint />} />

      {/* MASTERS */}
      <Route path="/Bank" element={<Bank />} />
      <Route path="/Customer" element={<Customer />} />
      <Route path="/Location" element={<Location />} />
      <Route path="/Add_Location" element={<AddLocation />} />
      <Route path="/User" element={<UserCreate />} />
      <Route path="/Add_User" element={<AddUser />} />
      <Route path="/Items" element={<Items />} />
      <Route path="/Supplier" element={<Supplier />} />
      <Route path="/PriceUpdate" element={<PriceUpdate />} />
      <Route path="/ItemMapping" element={<ItemMapping />} />
      <Route path="/ItemBoxQty" element={<BoxQTYUpdate />} />
      <Route path="/GroupMaster" element={<AccountGroupMaster />} />
      <Route path="/LedgerMaster" element={<AccountLedgerMaster />} />
      <Route path="/GodownPassMapping" element={<GodownPassMapping />} />
      <Route path="/MailConfig" element={<MailConfig />} />
      <Route path="/ItemUOMMapping" element={<UOMMapping />} />
      <Route path="/UOMMaster" element={<UOMMaster />} />
      <Route path="/GSTMaster" element={<GSTMaster />} />
      <Route path="/Branch_Create" element={<Branchcreate />} />
      <Route path="/Login_Logs" element={<LoginLogs />} />
      {/* <Route path="/Add_Item" element={<AddItem />} /> */}
      {/* <Route path="/Add_Supplier" element={<SupplierAdd />} /> */}

      {/* Purchase Route's */}
      <Route path="/PurchaseOrder" element={<PurchaseOrder />} />
      <Route path="/PurchaseOrderCreate" element={<PurchaseOrderCreate />} />
      <Route path="/PurchaseEntry" element={<PurchaseEntry />} />
      <Route path="/PurchaseReturn" element={<PurchaseReturn />} />
      <Route path="/PurchaseReturnEntry" element={<PurchaseReturnEntry />} />

      {/* Sales Route's */}
      {/* <Route path="/SalesEntry" element={<SalesEntry />} /> */}
      {/* <Route path="/SalesEntry" element={<SalesEntry_New />} /> */}
      {/* <Route path="/SalesEntryNew" element={<SalesEntry_Final />} /> */}
      <Route path="/SalesEntry1" element={<SalesEntry />} />
      <Route path="/SalesEntry2" element={<SalesEntry_New />} />
      <Route path="/SalesEntry3" element={<SalesEntry_Final />} />

      <Route path="/SalesEntry" element={<SalesEntry_Final />} />
      <Route path="/SalesEntryEdit" element={<SalesEntry_Edit />} />
      <Route path="/SalesBills" element={<SalesBills />} />
      <Route path="/SalesReturn" element={<SalesReturn />} />
      <Route path="/SalesReturnEntry" element={<SalesReturnEntry />} />
      <Route path="/OpenSalesReturn" element={<OpenSalesReturn />} />
      <Route path="/GodownPassCreate" element={<GodownPassCreate />} />
      <Route path="/DynamicSelectBox" element={<DynamicSelectBox />} />

      {/* Stock Adjustment Route's */}
      <Route path="/NonSerialNo" element={<NonSerialNo />} />
      <Route path="/BatchWise" element={<BatchWise />} />
      <Route path="/SerialNoWise" element={<SerialNoWise />} />
      <Route path="/TransferApprove" element={<TransferApprove />} />
      <Route path="/TransferRequest" element={<TransferRequest />} />
      <Route path="/SelfTransfer" element={<SelfTransfer />} />

      {/* Accounts Route's */}
      <Route path="/GJV" element={<GJV />} />
      <Route path="/BRV" element={<BRV />} />
      <Route path="/BPV" element={<BPV />} />
      <Route path="/CRV" element={<CRV />} />
      <Route path="/CPV" element={<CPV />} />
      <Route path="/CreditNote" element={<CreditNote />} />
      <Route path="/DebitNote" element={<DebitNote />} />

      {/* Settlement Route's */}
      <Route path="/SupplierSettlement" element={<SupplierSettlement />} />
      <Route path="/SupplierSettlementEntry" element={<SupplierSettlementEntry />} />
      <Route path="/CustomerCollection" element={<CustomerCollection />} />
      <Route path="/CustomerCollectionEntry" element={<CustomerCollectionEntry />} />
      <Route path="/PaymentReceipts" element={<PaymentReceiptsIndex />} />
      <Route path="/CashHandOver" element={<CashHandOver />} />

      {/* Reports Route's */}
      <Route path="/Report" element={<Report />} />
      <Route path="/GSTReport" element={<GSTReport />} />
      <Route path="/PurchaseReport" element={<PurchaseReport />} />
      <Route path="/PurchaseReportView" element={<PurchaseReportView />} />
      <Route path="/PurchaseReturnReportView" element={<PurchaseReturnReportView />} />
      <Route path="/POReportView" element={<POReportView />} />
      <Route path="/P_SupplierWiseReport" element={<P_SupplierWiseReport />} />
      <Route path="/P_ItemWiseReport" element={<P_ItemWiseReport />} />
      <Route path="/S_ItemWiseReport" element={<S_ItemWiseReport />} />
      <Route path="/StockReport" element={<StockReport />} />
      <Route path="/StockAdjustmentReport" element={<StockAdjustmentReport />} />
      <Route path="/StockTransferReport" element={<StockTransferReport />} />
      <Route path="/StockTransferReportView" element={<StockTransferReportView />} />
      <Route path="/ItemTransactionReport" element={<ItemTransactionReport />} />
      <Route path="/PaymentTransactionReport" element={<PaymentTransactionReport />} />
      <Route path="/SalesReport" element={<SalesReport />} />
      <Route path="/SalesReportView" element={<SalesReportView />} />
      <Route path="/SalesReturnReportView" element={<SalesReturnReportView />} />
      <Route path="/MobileNoWiseReport" element={<MobileNoWiseReport />} />
      <Route path="/CustomerCollectionReport" element={<CustomerCollectionReport />} />
      <Route path="/SupplierSettlementReport" element={<SupplierSettlementReport />} />
      <Route path="/PaymentCollectionReport" element={<PaymentCollectionReport />} />
      <Route path="/GodownPassReport" element={<GodownPassReport />} />
      <Route path="/ConfigReports" element={<ConfigReports />} />
      <Route path="/CommonReports" element={<CommonReports />} />
      <Route path="/CashHandOverReport" element={<CashHandOverReport />} />
      <Route path="/GJVReport" element={<GJVReport />} />
      <Route path="/DebitNoteReport" element={<DebitNoteReport />} />
      <Route path="/CreditNoteReport" element={<CreditNoteReport />} />
      <Route path="/CommonAccountsReports" element={<CommonAccountsReports />} />

      {/* ACCOUNTS REPORT */}
      <Route path="/LedgerReport" element={<LedgerReport />} />
    </Routes>
  );
};

export default App;
