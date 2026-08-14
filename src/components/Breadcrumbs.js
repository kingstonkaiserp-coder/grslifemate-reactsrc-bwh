import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Chip from "@mui/material/Chip";
import { Reply, Refresh, Home } from "@mui/icons-material";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";

export default function ActionButtons() {
    const navigate = useNavigate();
    const location = useLocation();

    if (["/", "/login", "/Dashboard", "/SalesEntry", "/SalesEntryEdit"].includes(location.pathname)) {
        return null;
    }

    return (
        <div style={{ float: "left", marginBottom: "0.5%", marginTop: "0.5%" }}>
            &emsp;
            <Chip size="small" icon={<Reply />} label="Back" onClick={() => navigate(-1)} />
            &emsp;
            <Chip size="small" icon={<Refresh />} label="Refresh" onClick={() => window.location.reload()} />
            &emsp;
            <Chip size="small" icon={<Home />} label="Home" onClick={() => navigate("/Dashboard")} />
        </div>
    );
}
