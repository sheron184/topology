import React from 'react';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Typography, Tooltip, Switch, FormControlLabel } from '@mui/material';

const Breadcrumb = ({ brd, reRenderNewMap }) => {
    return (
        <Tooltip title="Refresh">
            <span
                style={{ display: 'flex', alignItems: 'center' }}
                key={brd.map_id}>
                <ChevronRightIcon sx={{ marginLeft: '5px', marginRight: '5px' }} />
                <Typography
                    variant='body1'
                    sx={{
                        color: "#fff",
                        background: "#051f3d",
                        padding: "1px 10px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        borderRadius: "35px"
                    }}
                    onClick={() => reRenderNewMap(brd.map_id, brd.map_name, "breadcrumb")}>
                    {brd.map_name} <span style={{ marginLeft: '5px', display: "flex" }}><RefreshIcon fontSize="small" /></span>
                </Typography>
            </span>
        </Tooltip>
    )
}

export default Breadcrumb;