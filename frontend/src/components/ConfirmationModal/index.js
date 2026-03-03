import React, { useState, useEffect } from "react";
import Button from "@material-ui/core/Button";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import Typography from "@material-ui/core/Typography";
import { FormControl, InputLabel, Select, MenuItem, CircularProgress } from "@material-ui/core";
import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import toastError from "../../errors/toastError";

const ConfirmationModal = ({ title, children, open, onClose, onConfirm, isCellPhone, onSave }) => {
	const [whatsApps, setWhatsApps] = useState([]);
	const [selectedWhatsapp, setSelectedWhatsapp] = useState("");
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (open && isCellPhone) {
			setLoading(true);
			const fetchWhatsApps = async () => {
				try {
					const { data } = await api.get("/whatsapp", {
						params: { session: 0 }
					});
					setWhatsApps(data);
					
					// Se houver apenas uma conexão, seleciona automaticamente
					if (data.length === 1) {
						setSelectedWhatsapp(data[0].id);
					}
				} catch (err) {
					toastError(err);
				} finally {
					setLoading(false);
				}
			};
			fetchWhatsApps();
		}
	}, [open, isCellPhone]);

	const handleClose = () => {
		setSelectedWhatsapp("");
		onClose(false);
	};

	const handleConfirm = () => {
		if (isCellPhone && onSave) {
			if (!selectedWhatsapp) {
				toastError("Por favor, selecione uma conexão do WhatsApp");
				return;
			}
			onSave(selectedWhatsapp);
			handleClose();
		} else {
			onClose(false);
			onConfirm();
		}
	};

	return (
		<Dialog
			open={open}
			onClose={handleClose}
			aria-labelledby="confirm-dialog"
		>
			<DialogTitle id="confirm-dialog">{title}</DialogTitle>
			<DialogContent dividers>
				<Typography>{children}</Typography>
				
				{isCellPhone && (
					<FormControl variant="outlined" fullWidth style={{ marginTop: 20 }}>
						<InputLabel id="whatsapp-select-label">
							Selecione a Conexão
						</InputLabel>
						<Select
							labelId="whatsapp-select-label"
							value={selectedWhatsapp}
							onChange={(e) => setSelectedWhatsapp(e.target.value)}
							label="Selecione a Conexão"
							disabled={loading}
						>
							{loading ? (
								<MenuItem disabled>
									<CircularProgress size={20} style={{ marginRight: 10 }} />
									Carregando conexões...
								</MenuItem>
							) : whatsApps.length === 0 ? (
								<MenuItem disabled>
									Nenhuma conexão disponível
								</MenuItem>
							) : (
								whatsApps.map((whatsapp) => (
									<MenuItem key={whatsapp.id} value={whatsapp.id}>
										{whatsapp.name} - {whatsapp.status === "CONNECTED" ? "Conectado" : whatsapp.status}
									</MenuItem>
								))
							)}
						</Select>
					</FormControl>
				)}
			</DialogContent>
			<DialogActions>
				<Button
					variant="contained"
					onClick={handleClose}
					color="default"
				>
					{i18n.t("confirmationModal.buttons.cancel")}
				</Button>
				<Button
					variant="contained"
					onClick={handleConfirm}
					color="secondary"
					disabled={isCellPhone && !selectedWhatsapp}
				>
					{isCellPhone ? "Ok" : i18n.t("confirmationModal.buttons.confirm")}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default ConfirmationModal;