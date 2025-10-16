const Styles = {
    topBar: {
        marginTop: '10px',
        marginBottom: '22px',
        display: 'flex',
        alignItems: 'center',
        padding: '8px 12px',
        justifyContent: 'space-between',
    },
    topBarAutoComplete: {
        '& .MuiOutlinedInput-root': {
            padding: '3px !important',
            fontSize: '14px',
        },
        width: '175px',
        marginLeft: 'auto',
        paddingBottom: '5px',
        marginRight: '5px',
    },
    topBarSide: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
    }
}

export const getEventLogStyles = (eventLog, currentLog) => {
    return {
        backgroundColor: eventLog[currentLog]['color'],
        color: "#222",
        padding: '6px 10px',
        borderRadius: '6px',
        fontSize: '14px',
        height: 'fit-content',
        opacity: '0.5',
        display: 'flex',
        alignItems: 'center',
        position: 'fixed',
        fontFamily: 'Arial, sans-serif',
        bottom: '20px',
        right: '10px',
        transform: 'translateX(-50%)',
        width: '420px',
        zIndex: '9999',
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.25)',
    }
}

export default Styles;