import React, { useEffect, useState, useRef } from "react";
import '@reactflow/node-resizer/dist/style.css';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import './context.css';
import styled from "@emotion/styled";
import States from "../utils/States";
import utilFunc from "../utils/func";

const StyledTypography = styled(Typography)`font-size:0.8rem; margin-bottom: 5px;`;
const StyledHeading = styled(Typography)`font-size:1rem;font-weight: bold;`;
const SpanStyled = styled('span')`margin-left: 5px`;

const ServiceContext = ({ item, beData, type }) => {
    const lastCheckDate = new Date(beData.last_check * 1000);
    const nextCheckDate = utilFunc.getNextCheck(beData.last_check);
    const lastStateChangeDate = utilFunc.getDateTime(beData.last_state_change);

    const formatter = new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });

    const formattedDate = formatter.format(lastCheckDate);

    return (
        <>
            <div style={{
                padding: "6px",
                zIndex: 9999,
                fontSize: '15px',
                width: "450px"
            }}>
                <div>
                    <StyledTypography style={{
                        fontWeight: "bold"
                    }} variant="h6" gutterBottom>
                        Service <span variant="caption">{`( Last State Check - ${lastCheckDate.toString().split('GMT')[0]} )`}</span>
                    </StyledTypography>

                    <Divider />
                </div>
                <div style={{ marginTop: '5px' }}>
                    <StyledTypography className="p" variant="body2" gutterBottom>
                        Host Name <SpanStyled>-</SpanStyled> <SpanStyled>{beData.name}</SpanStyled>
                    </StyledTypography>
                    <StyledTypography className="p" variant="body2" gutterBottom>
                        Service Name <SpanStyled>-</SpanStyled><SpanStyled>{beData.description}</SpanStyled>
                    </StyledTypography>
                    <StyledTypography
                        className="p"
                        sx={{
                            backgroundColor: States.service[beData.state].color,
                            borderRadius: '3px',
                            padding: '1px 3px'
                        }}
                        variant="body2"
                        gutterBottom>
                        Summary State <SpanStyled>-</SpanStyled> <SpanStyled>{States.service[beData.state].label}</SpanStyled>
                    </StyledTypography>
                    <StyledTypography className="p" variant="body2" gutterBottom>
                        Summary Output <SpanStyled>-</SpanStyled> <SpanStyled>{beData.output}</SpanStyled>
                    </StyledTypography>
                    <StyledTypography className="p" variant="body2" gutterBottom>
                        Last Check <SpanStyled>-</SpanStyled> <SpanStyled>{formattedDate.replace(/\//g, '-')}</SpanStyled>
                    </StyledTypography>
                    <StyledTypography className="p" variant="body2" gutterBottom>
                        Next Check <SpanStyled>-</SpanStyled> <SpanStyled>{nextCheckDate}</SpanStyled>
                    </StyledTypography>
                    <StyledTypography className="p" variant="body2" gutterBottom>
                        Last State Changes <SpanStyled>-</SpanStyled> <SpanStyled>{lastStateChangeDate}</SpanStyled>
                    </StyledTypography>
                </div>
            </div>
        </>
    )
}

export default ServiceContext;