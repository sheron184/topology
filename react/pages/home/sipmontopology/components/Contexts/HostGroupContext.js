import React, { useEffect, useState, useRef } from "react";
import '@reactflow/node-resizer/dist/style.css';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import './context.css';
import Paper from '@mui/material/Paper';
import styled from "@emotion/styled";

const StyledTypography = styled(Typography)`font-size:0.8rem; margin-bottom: 5px;`;
const StyledHeading = styled(Typography)`font-size:1rem;font-weight: bold;`;
const SpanStyled = styled('span')`margin-left: 5px`;

const StateColors = {
    "0": "#61B615",
    "1": "#DC143C",
    "2": "#DC0303",
    "3": "red",
    "4": "gray"
}

const stateLabels = {
    "0": "OK",
    "1": "CRITICAL",
    "2": "DOWN",
    "3": "WARNING",
    "4": "UNKNOWN"
};

const HostGroupContext = ({ item, beData }) => {
    const lastCheckDate = new Date(beData.last_state_check * 1000).toString().split('GMT')[0];
    return (
        <>
            <div style={{
                padding: "6px",
                zIndex: 9999,
                fontSize: '15px',
                width: '450px'
            }}>
                <div>
                    <StyledTypography variant="h6" className="h6" gutterBottom>
                        Host Group <span>{`( Last State Check ${lastCheckDate} )`}</span>
                    </StyledTypography>

                    <Divider />
                </div>
                <div style={{ marginTop: '6px' }}>
                    <div>
                        <StyledTypography className="p" variant="body2" gutterBottom>
                            Host Group Name <SpanStyled>-</SpanStyled> <SpanStyled>{item.data.general.group_name}</SpanStyled>
                        </StyledTypography>
                    </div>
                    <div>
                        <StyledTypography
                            className="p"
                            sx={{
                                backgroundColor: StateColors[beData.state],
                                borderRadius: '3px',
                                padding: '1px 3px'
                            }}
                            variant="body2"
                            gutterBottom>
                            Summary State <SpanStyled>-</SpanStyled> <SpanStyled>{stateLabels[beData.state]}</SpanStyled>
                        </StyledTypography>
                        <StyledTypography className="p" variant="body2" gutterBottom>
                            Summary Output <SpanStyled>-</SpanStyled> <SpanStyled>{beData.summary_state}</SpanStyled>
                        </StyledTypography>
                    </div>
                </div>
            </div>
        </>
    )
}

export default HostGroupContext;