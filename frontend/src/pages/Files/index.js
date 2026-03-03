import React, {
    useState,
    useEffect,
    useReducer,
    useCallback,
    useContext,
} from "react";
import { toast } from "react-toastify";

import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableContainer from "@material-ui/core/TableContainer";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import IconButton from "@material-ui/core/IconButton";
import SearchIcon from "@material-ui/icons/Search";
import TextField from "@material-ui/core/TextField";
import InputAdornment from "@material-ui/core/InputAdornment";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import Container from "@material-ui/core/Container";
import Chip from "@material-ui/core/Chip";
import Grid from "@material-ui/core/Grid";

import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";
import FolderIcon from "@material-ui/icons/Folder";
import FolderOpenIcon from "@material-ui/icons/FolderOpen";
import InsertDriveFileIcon from "@material-ui/icons/InsertDriveFile";
import FilterListIcon from "@material-ui/icons/FilterList";
import AddIcon from "@material-ui/icons/Add";
import DescriptionIcon from "@material-ui/icons/Description";
import StorageIcon from "@material-ui/icons/Storage";
import CloudIcon from "@material-ui/icons/Cloud";
import TrendingUpIcon from "@material-ui/icons/TrendingUp";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import FileModal from "../../components/FileModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { socketConnection } from "../../services/socket";
import { AuthContext } from "../../context/Auth/AuthContext";

const reducer = (state, action) => {
    if (action.type === "LOAD_FILES") {
        const files = action.payload;
        const newFiles = [];

        files.forEach((fileList) => {
            const fileListIndex = state.findIndex((s) => s.id === fileList.id);
            if (fileListIndex !== -1) {
                state[fileListIndex] = fileList;
            } else {
                newFiles.push(fileList);
            }
        });

        return [...state, ...newFiles];
    }

    if (action.type === "UPDATE_FILES") {
        const fileList = action.payload;
        const fileListIndex = state.findIndex((s) => s.id === fileList.id);

        if (fileListIndex !== -1) {
            state[fileListIndex] = fileList;
            return [...state];
        } else {
            return [fileList, ...state];
        }
    }

    if (action.type === "DELETE_TAG") {
        const fileListId = action.payload;

        const fileListIndex = state.findIndex((s) => s.id === fileListId);
        if (fileListIndex !== -1) {
            state.splice(fileListIndex, 1);
        }
        return [...state];
    }

    if (action.type === "RESET") {
        return [];
    }
};

const useStyles = makeStyles((theme) => ({
    container: {
        paddingTop: "32px",
        paddingBottom: "32px",
        maxWidth: "1600px",
        margin: "0 auto",
        padding: "32px 40px",
    },
    header: {
        background: "#ffffff",
        borderBottom: "3px solid #0D3999",
        padding: "20px 0",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
        width: "100%",
    },
    headerContent: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        maxWidth: "1600px",
        margin: "0 auto",
        padding: "0 40px",
        position: "relative",
        zIndex: 1,
    },
    headerText: {
        display: "flex",
        flexDirection: "column",
    },
    headerTitle: {
        fontWeight: 700,
        fontSize: "22px",
        color: "#1a1a1a",
        marginBottom: "2px",
        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        display: "flex",
        alignItems: "center",
        gap: "12px",
    },
    headerSubtitle: {
        fontSize: "13px",
        color: "#666666",
        fontWeight: 500,
        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    countChip: {
        background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
        color: "white",
        fontWeight: 700,
        fontSize: "13px",
        height: "28px",
        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    filtersSection: {
        background: "#ffffff",
        border: "1px solid #e0e0e0",
        borderRadius: "12px",
        padding: "24px",
        marginBottom: "24px",
        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    },
    filtersTitle: {
        fontSize: "16px",
        fontWeight: 700,
        color: "#1a1a1a",
        marginBottom: "20px",
        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        display: "flex",
        alignItems: "center",
    },
    filtersGroup: {
        display: "flex",
        alignItems: "center",
        gap: "16px",
        flexWrap: "wrap",
    },
    searchField: {
        flex: 1,
        minWidth: "300px",
        "& .MuiOutlinedInput-root": {
            borderRadius: "8px",
            fontSize: "14px",
            color: "#333333",
            background: "#ffffff",
            fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            transition: "all 0.2s ease",
            height: "42px",
            "& fieldset": {
                borderColor: "#e0e0e0",
                borderWidth: "2px",
            },
            "&:hover fieldset": {
                borderColor: "#0D3999",
            },
            "&.Mui-focused fieldset": {
                borderColor: "#0D3999",
                boxShadow: "0 0 0 4px rgba(13, 57, 153, 0.1)",
            },
        },
    },
    addButton: {
        padding: "10px 24px",
        background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
        color: "white",
        borderRadius: "10px",
        fontWeight: 600,
        textTransform: "none",
        fontSize: "14px",
        boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
        transition: "all 0.3s ease",
        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        height: "42px",
        "&:hover": {
            background: "linear-gradient(135deg, #0A2C7A 0%, #071F5C 100%)",
            transform: "translateY(-2px)",
            boxShadow: "0 6px 20px rgba(13, 57, 153, 0.4)",
        },
    },
    statsSection: {
        marginBottom: "32px",
    },
    sectionTitle: {
        fontWeight: 700,
        fontSize: "16px",
        color: "#1a1a1a",
        marginBottom: "20px",
        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
    statCard: {
        background: "#ffffff",
        border: "1px solid #e0e0e0",
        borderRadius: "12px",
        padding: "24px 20px",
        transition: "all 0.3s ease",
        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
        position: "relative",
        overflow: "hidden",
        minHeight: "140px",
        cursor: "pointer",
        height: "100%",
        "&:hover": {
            boxShadow: "0 6px 20px rgba(0, 0, 0, 0.12)",
            transform: "translateY(-4px)",
            "& $cardBackgroundIcon": {
                transform: "translate(10px, -10px) scale(1.1)",
                opacity: 0.15,
            },
        },
    },
    cardBackgroundIcon: {
        position: "absolute",
        right: "-10px",
        bottom: "-10px",
        fontSize: "120px",
        opacity: 0.08,
        transition: "all 0.4s ease",
        pointerEvents: "none",
    },
    totalCard: {
        "& $cardIcon": {
            background: "rgba(13, 57, 153, 0.1)",
            color: "#0D3999",
        },
    },
    fileCard: {
        "& $cardIcon": {
            background: "rgba(34, 197, 94, 0.1)",
            color: "#16a34a",
        },
    },
    storageCard: {
        "& $cardIcon": {
            background: "rgba(168, 85, 247, 0.1)",
            color: "#a855f7",
        },
    },
    cloudCard: {
        "& $cardIcon": {
            background: "rgba(251, 191, 36, 0.1)",
            color: "#f59e0b",
        },
    },
    cardContent: {
        position: "relative",
        zIndex: 2,
        display: "flex",
        flexDirection: "column",
        height: "100%",
    },
    cardIcon: {
        width: "44px",
        height: "44px",
        borderRadius: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: "12px",
        fontSize: "22px",
    },
    cardTitle: {
        fontSize: "13px",
        fontWeight: 600,
        color: "#666666",
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        marginBottom: "12px",
        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    cardValue: {
        fontSize: "32px",
        fontWeight: 700,
        lineHeight: 1,
        color: "#1a1a1a",
        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    tableCard: {
        background: "#ffffff",
        border: "1px solid #e0e0e0",
        borderRadius: "12px",
        padding: "24px",
        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    },
    filesTable: {
        width: "100%",
        borderCollapse: "collapse",
        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        "& thead th": {
            padding: "12px 16px",
            textAlign: "center",
            fontSize: "12px",
            fontWeight: 700,
            color: "#666666",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            background: "#f5f5f5",
            borderBottom: "2px solid #0D3999",
            fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        },
        "& tbody td": {
            padding: "16px",
            fontSize: "14px",
            color: "#333333",
            borderBottom: "1px solid #e0e0e0",
            fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            textAlign: "center",
        },
        "& tbody tr": {
            transition: "background 0.2s ease",
            "&:hover": {
                background: "#f9f9f9",
            },
        },
    },
    fileName: {
        fontWeight: 600,
        color: "#1a1a1a",
        fontSize: "14px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        justifyContent: "center",
        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    fileIconSmall: {
        color: "#666666",
        fontSize: "18px",
    },
    actionButtons: {
        display: "flex",
        gap: "8px",
        justifyContent: "center",
    },
    editIcon: {
        width: "36px",
        height: "36px",
        borderRadius: "8px",
        background: "rgba(13, 57, 153, 0.1)",
        color: "#0D3999",
        transition: "all 0.3s ease",
        "&:hover": {
            background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
            color: "white",
            transform: "translateY(-2px)",
            boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
        },
    },
    deleteIcon: {
        width: "36px",
        height: "36px",
        borderRadius: "8px",
        background: "rgba(239, 68, 68, 0.1)",
        color: "#dc2626",
        transition: "all 0.3s ease",
        "&:hover": {
            background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
            color: "white",
            transform: "translateY(-2px)",
            boxShadow: "0 4px 12px rgba(220, 38, 38, 0.3)",
        },
    },
    emptyState: {
        textAlign: "center",
        padding: "48px 32px",
    },
    emptyStateIcon: {
        fontSize: "64px",
        color: "#d0d0d0",
        marginBottom: "16px",
    },
}));

const FileLists = () => {
    const classes = useStyles();

    const { user } = useContext(AuthContext);

    const [loading, setLoading] = useState(false);
    const [pageNumber, setPageNumber] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [selectedFileList, setSelectedFileList] = useState(null);
    const [deletingFileList, setDeletingFileList] = useState(null);
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);
    const [searchParam, setSearchParam] = useState("");
    const [files, dispatch] = useReducer(reducer, []);
    const [fileListModalOpen, setFileListModalOpen] = useState(false);

    const fetchFileLists = useCallback(async () => {
        try {
            const { data } = await api.get("/files/", {
                params: { searchParam, pageNumber },
            });
            dispatch({ type: "LOAD_FILES", payload: data.files });
            setHasMore(data.hasMore);
            setLoading(false);
        } catch (err) {
            toastError(err);
        }
    }, [searchParam, pageNumber]);

    useEffect(() => {
        dispatch({ type: "RESET" });
        setPageNumber(1);
    }, [searchParam]);

    useEffect(() => {
        setLoading(true);
        const delayDebounceFn = setTimeout(() => {
            fetchFileLists();
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [searchParam, pageNumber, fetchFileLists]);

    useEffect(() => {
        const socket = socketConnection({ companyId: user.companyId });

        socket.on(`company-${user.companyId}-file`, (data) => {
            if (data.action === "update" || data.action === "create") {
                dispatch({ type: "UPDATE_FILES", payload: data.files });
            }

            if (data.action === "delete") {
                dispatch({ type: "DELETE_USER", payload: +data.fileId });
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [user]);

    const handleOpenFileListModal = () => {
        setSelectedFileList(null);
        setFileListModalOpen(true);
    };

    const handleCloseFileListModal = () => {
        setSelectedFileList(null);
        setFileListModalOpen(false);
    };

    const handleSearch = (event) => {
        setSearchParam(event.target.value.toLowerCase());
    };

    const handleEditFileList = (fileList) => {
        setSelectedFileList(fileList);
        setFileListModalOpen(true);
    };

    const handleDeleteFileList = async (fileListId) => {
        try {
            await api.delete(`/files/${fileListId}`);
            toast.success(i18n.t("files.toasts.deleted"));
        } catch (err) {
            toastError(err);
        }
        setDeletingFileList(null);
        setSearchParam("");
        setPageNumber(1);

        dispatch({ type: "RESET" });
        setPageNumber(1);
        await fetchFileLists();
    };

    const loadMore = () => {
        setPageNumber((prevState) => prevState + 1);
    };

    const handleScroll = (e) => {
        if (!hasMore || loading) return;
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        if (scrollHeight - (scrollTop + 100) < clientHeight) {
            loadMore();
        }
    };

    const getFileStats = () => {
        const total = files.length;
        return { total };
    };

    const stats = getFileStats();

    const SimpleCard = ({ icon: Icon, title, value, cardClass, iconColor }) => (
        <div className={`${classes.statCard} ${cardClass}`}>
            <div className={classes.cardBackgroundIcon} style={{ color: iconColor }}>
                <Icon style={{ fontSize: "120px" }} />
            </div>
            <div className={classes.cardContent}>
                <div className={classes.cardIcon}>
                    <Icon style={{ fontSize: "22px" }} />
                </div>
                <Typography className={classes.cardTitle}>
                    {title}
                </Typography>
                <Typography className={classes.cardValue}>
                    {value}
                </Typography>
            </div>
        </div>
    );

    return (
        <div style={{ 
            backgroundColor: "#f5f5f5", 
            minHeight: "100vh",
            fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        }}>
            <ConfirmationModal
                title={deletingFileList && `${i18n.t("files.confirmationModal.deleteTitle")}`}
                open={confirmModalOpen}
                onClose={setConfirmModalOpen}
                onConfirm={() => handleDeleteFileList(deletingFileList.id)}
            >
                {i18n.t("files.confirmationModal.deleteMessage")}
            </ConfirmationModal>
            
            <FileModal
                open={fileListModalOpen}
                onClose={handleCloseFileListModal}
                reload={fetchFileLists}
                aria-labelledby="form-dialog-title"
                fileListId={selectedFileList && selectedFileList.id}
            />

            {/* Header Section */}
            <header className={classes.header}>
                <div className={classes.headerContent}>
                    <div className={classes.headerText}>
                        <Typography className={classes.headerTitle}>
                            <FolderOpenIcon style={{ fontSize: "28px", color: "#0D3999" }} />
                            {i18n.t("files.title")}
                            <Chip 
                                label={files.length} 
                                className={classes.countChip} 
                                size="small"
                            />
                        </Typography>
                        <Typography className={classes.headerSubtitle}>
                            Gerencie listas de arquivos e documentos do sistema
                        </Typography>
                    </div>
                </div>
            </header>

            {/* Main Container */}
            <main className={classes.container} style={{ position: "relative", zIndex: 1 }}>
                {/* Filters Section */}
                <Paper className={classes.filtersSection} elevation={0}>
                    <Typography className={classes.filtersTitle}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                            <path d="M3 6h18M7 12h10M10 18h4" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        Buscar e Gerenciar Arquivos
                    </Typography>
                    
                    <div className={classes.filtersGroup}>
                        <TextField
                            placeholder={i18n.t("contacts.searchPlaceholder")}
                            type="search"
                            value={searchParam}
                            onChange={handleSearch}
                            className={classes.searchField}
                            variant="outlined"
                            size="small"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon style={{ color: "#666666" }} />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        
                        <Button
                            className={classes.addButton}
                            variant="contained"
                            onClick={handleOpenFileListModal}
                            startIcon={<AddIcon />}
                        >
                            {i18n.t("files.buttons.add")}
                        </Button>
                    </div>
                </Paper>

                {/* Statistics Section */}
                <Box className={classes.statsSection}>
                    <Typography className={classes.sectionTitle}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginRight: "4px" }}>
                            <path d="M22 12L18 8v3H3v2h15v3l4-4z" fill="#0D3999" />
                            <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-8-5z" stroke="#0D3999" strokeWidth="2" fill="none" />
                        </svg>
                        Estatísticas dos Arquivos
                    </Typography>
                    
                    <Grid container spacing={2}>
                        <Grid item xs={6} sm={3}>
                            <SimpleCard
                                icon={FolderIcon}
                                title="Total de Listas"
                                value={stats.total}
                                cardClass={classes.totalCard}
                                iconColor="#0D3999"
                            />
                        </Grid>

                        <Grid item xs={6} sm={3}>
                            <SimpleCard
                                icon={InsertDriveFileIcon}
                                title="Arquivos Ativos"
                                value={stats.total}
                                cardClass={classes.fileCard}
                                iconColor="#16a34a"
                            />
                        </Grid>

                        <Grid item xs={6} sm={3}>
                            <SimpleCard
                                icon={StorageIcon}
                                title="Armazenamento"
                                value="OK"
                                cardClass={classes.storageCard}
                                iconColor="#a855f7"
                            />
                        </Grid>

                        <Grid item xs={6} sm={3}>
                            <SimpleCard
                                icon={CloudIcon}
                                title="Sincronização"
                                value="Ativo"
                                cardClass={classes.cloudCard}
                                iconColor="#f59e0b"
                            />
                        </Grid>
                    </Grid>
                </Box>

                {/* Table Section */}
                <Paper className={classes.tableCard} elevation={0}>
                    <TableContainer
                        style={{ 
                            maxHeight: 600,
                            overflowY: "auto"
                        }}
                        onScroll={handleScroll}
                    >
                        <Table stickyHeader className={classes.filesTable}>
                            <TableHead>
                                <TableRow>
                                    <TableCell align="center">
                                        <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                                            <DescriptionIcon style={{ fontSize: 16, color: "#666666" }} />
                                            <span>{i18n.t("files.table.name")}</span>
                                        </Box>
                                    </TableCell>
                                    <TableCell align="center">
                                        {i18n.t("files.table.actions")}
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {files.length > 0 ? (
                                    <>
                                        {files.map((fileList) => (
                                            <TableRow key={fileList.id}>
                                                <TableCell align="center">
                                                    <Typography className={classes.fileName}>
                                                        <InsertDriveFileIcon className={classes.fileIconSmall} />
                                                        {fileList.name}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <div className={classes.actionButtons}>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleEditFileList(fileList)}
                                                            className={classes.editIcon}
                                                            title="Editar"
                                                        >
                                                            <EditIcon fontSize="small" />
                                                        </IconButton>

                                                        <IconButton
                                                            size="small"
                                                            onClick={(e) => {
                                                                setConfirmModalOpen(true);
                                                                setDeletingFileList(fileList);
                                                            }}
                                                            className={classes.deleteIcon}
                                                            title="Deletar"
                                                        >
                                                            <DeleteOutlineIcon fontSize="small" />
                                                        </IconButton>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {loading && <TableRowSkeleton columns={2} />}
                                    </>
                                ) : (
                                    !loading && (
                                        <TableRow>
                                            <TableCell colSpan={2} align="center">
                                                <Box className={classes.emptyState}>
                                                    <FolderOpenIcon className={classes.emptyStateIcon} />
                                                    <Typography style={{ marginBottom: 8, fontWeight: 600, fontSize: "16px", color: "#1a1a1a" }}>
                                                        Nenhuma lista de arquivos encontrada
                                                    </Typography>
                                                    <Typography style={{ color: "#666666", fontSize: "14px" }}>
                                                        Crie sua primeira lista para começar a organizar arquivos
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    )
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            </main>
        </div>
    );
};

export default FileLists;