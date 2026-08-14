import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';


import { CircularProgress, Backdrop } from '@mui/material';
import { Input, Button, message, Select, Divider, Modal, Typography as TG } from 'antd';

const { Text } = TG;
const { TextArea } = Input;
const { Option } = Select;

export default function MenuAppBar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [ItemListData, setItemListData] = useState([]);
    const [ItemRateDetails, setItemRateDetails] = useState(null);
    const [ModelLoader, setModelLoader] = useState(false);
    const [SelectedItem, setSelectedItem] = useState(null);


    useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.key === "F9") {
                setIsModalOpen(true);
            }
        };

        window.addEventListener("keydown", handleKeyPress);
        return () => {
            window.removeEventListener("keydown", handleKeyPress);
        };
    }, []);


    if (location.pathname === '/' || location.pathname === '/login') {
        return null;
    }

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
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={ModelLoader} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <Modal
                title={<h5 style={{ textAlign: "center", fontWeight: "bold" }}>Shortcut Keys Details</h5>}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={950}
            >
                <div style={{ padding: "15px", fontSize: "16px", color: "#333" }}>
                    <ul style={{ listStyleType: "none", padding: 0 }}>
                        <li><b>1.</b> Press <b className="text-dark">Enter</b> to move focus to the <b className="text-primary">next input box</b>.</li>
                        <li><b>2.</b> Press <b className="text-dark">Shift + Enter</b> to move focus to the <b className="text-primary">previous input box</b>.</li>
                        <li><b>3.</b> On the Purchase and Sales Entry page, press <b className="text-dark">F6</b> to move focus to the <b className="text-primary">added table row</b>.</li>
                        <li><b>4.</b> Press <b className="text-dark">F1</b> to add <b className="text-primary">Rate1</b>.</li>
                        <li><b>5.</b> Press <b className="text-dark">F2</b> to add <b className="text-primary">Rate2</b>.</li>
                        <li><b>6.</b> Press <b className="text-dark">F3</b> to add <b className="text-primary">Rate3</b>.</li>
                        <li><b>7.</b> Press <b className="text-dark">F4</b> to add <b className="text-primary">Rate4</b>.</li>
                        <li><b>8.</b> Press <b className="text-dark">F5</b> to enable the <b className="text-primary">Rate Change</b> option.</li>
                        <li><b>9.</b> Press <b className="text-dark">F8</b> to display the <b className="text-primary">Re Order List</b> modal.</li>
                        <li><b>10.</b> Press <b className="text-dark">F9</b> to display the <b className="text-primary">Shortcut Keys</b> modal.</li>
                        <li><b>11.</b> Press <b className="text-dark">F10</b> to display the <b className="text-primary">Item Rate View</b> modal.</li>
                    </ul>
                </div>

                <div style={{ display: "flex", justifyContent: "center" }}>
                    <Button type="primary" size="large" onClick={() => setIsModalOpen(false)} style={{ borderRadius: "8px" }}>
                        Close
                    </Button>
                </div>
            </Modal>

        </>
    );
}
