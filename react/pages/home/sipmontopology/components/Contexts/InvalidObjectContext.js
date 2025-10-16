import React from 'react';
import Typography from '@mui/material/Typography';
import styled from "@emotion/styled";
import Divider from '@mui/material/Divider';

const StyledHeading = styled(Typography)`font-size:0.9rem;font-weight: bold;`;
const StyledTypography = styled(Typography)`font-size:0.8rem; margin-bottom: 5px;`;
const SpanStyled = styled('span')`margin-left: 5px`;

export default function InvalidObjectContext({ node }) {
    const type = node.type.charAt(0).toUpperCase() + node.type.slice(1);
    return (
        <div
            style={{
                padding: "3px 6px",
                zIndex: 9999,
                fontSize: '15px',
                width: "375px",
            }}>
            <StyledHeading style={{ marginBottom: 0, cursor: "pointer" }} variant="body1" gutterBottom>
                {type} <StyledTypography variant="caption">{`( Last State Check - N/A )`}</StyledTypography>
            </StyledHeading>
            <Divider />
            <div style={{ marginTop: '12px' }}>
                <StyledTypography className="p" variant="body2" gutterBottom>
                    Output <SpanStyled>-</SpanStyled> <SpanStyled>Invalid Object. The object is disabled, deleted or config data was modified.</SpanStyled>
                </StyledTypography>
                <StyledTypography
                    className="p"
                    sx={{
                        backgroundColor: "lightblue",
                        borderRadius: '3px',
                        padding: '1px 3px',
                        marginTop: '12px',
                        color: 'black'
                    }}
                    variant="body2"
                    gutterBottom>
                    State <SpanStyled>-</SpanStyled> <SpanStyled>Error</SpanStyled>
                </StyledTypography>
            </div>
        </div>
    )
}
