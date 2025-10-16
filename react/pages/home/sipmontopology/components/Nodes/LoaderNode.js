import CircularProgress from '@mui/material/CircularProgress';


const LoaderNode = ({ data }) => {
    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
                <CircularProgress size={10} color="secondary" />
            </div>
            <span style={{ textAlign: 'center', fontSize: '8px' }}>
                Map is loading..
            </span>
        </>
    )
}

export default LoaderNode;