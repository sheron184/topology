import * as React from 'react';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import SettingsIcon from '@mui/icons-material/Settings';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';

const SettingsMenu = ({
    anchorEl,
    handleClose,
    voiceAlertsEnabled,
    toggleVoiceAlerts,
    eventLogEnabled,
    toggleEventLog,
}) => {
    const open = Boolean(anchorEl);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    return (
        <Menu
            id="basic-menu"
            anchorEl={anchorEl}
            open={open}
            size="small"
            onClose={handleClose}
            MenuListProps={{
                'aria-labelledby': 'basic-button',
            }}
        >
            <MenuItem>
                <FormControlLabel
                    control={<Switch checked={voiceAlertsEnabled} size="small" onChange={toggleVoiceAlerts} />}
                    label="Voice Alerts"
                />
            </MenuItem>
            <MenuItem>
                <FormControlLabel
                    control={<Switch checked={eventLogEnabled} size="small" onChange={toggleEventLog} />}
                    label="Event Log"
                />
            </MenuItem>
        </Menu>
    )
}

export default SettingsMenu;
