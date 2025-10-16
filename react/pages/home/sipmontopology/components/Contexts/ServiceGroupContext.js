import React, { useEffect, useState, useRef } from "react";
import '@reactflow/node-resizer/dist/style.css';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import './context.css';
import styled from "@emotion/styled";
import States from "../utils/States";

const StyledTypography = styled(Typography)`font-size:0.8rem; margin-bottom: 5px;`;
const StyledHeading = styled(Typography)`font-size:1rem;font-weight: bold;`;
const SpanStyled = styled('span')`margin-left: 5px`;

const ServiceGroupContext = ({ item, beData }) => {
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
                    <StyledTypography
                        style={{
                            fontWeight: "bold"
                        }} variant="h5" className="h5" gutterBottom>
                        Service Group <span>{`( Last State Check ${lastCheckDate} )`}</span>
                    </StyledTypography>

                    <Divider />
                </div>
                <div style={{ marginTop: '6px' }}>
                    <div>
                        <StyledTypography className="p" variant="body2" gutterBottom>
                            Service Group Name <SpanStyled>-</SpanStyled> <SpanStyled>{item.data.general.group_name}</SpanStyled>
                        </StyledTypography>
                    </div>
                    <div>
                        <StyledTypography
                            className="p"
                            sx={{
                                backgroundColor: States.service[beData.state].color,
                                borderRadius: '3px',
                                padding: '1px 3px',
                            }}
                            variant="body2"
                            gutterBottom>
                            Summary State <SpanStyled>-</SpanStyled> <SpanStyled>{States.service[beData.state].label}</SpanStyled>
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

export default ServiceGroupContext;