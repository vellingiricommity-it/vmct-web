import { useEffect, useState } from "react";
import {
    Autocomplete,
    Box,
    Button,
    Dialog,
    IconButton,
    InputAdornment,
    MenuItem,
    TextField,
    Typography,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
// import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

const BRAND = "#681C32";
const BRAND_DARK = "#521426";
const BORDER = "#E8D9C8";
const SURFACE = "#FFFCF8";
const ERROR = "#B3261E";

const PAYMENT_MODES = ["Cash", "UPI", "Card", "Cheque", "Bank Transfer"];
const YEARS = ["2027", "2026", "2025"];

/* ---------- shared styles ---------- */

const inputSx = {
    "& .MuiOutlinedInput-root": {
        backgroundColor: SURFACE,
        borderRadius: 2,
        minHeight: 48,
        "& fieldset": { borderColor: BORDER },
        "&:hover fieldset": { borderColor: BRAND },
        "&.Mui-focused fieldset": {
            borderColor: BRAND,
            borderWidth: 2,
        },
    },
    "& .MuiFormHelperText-root": {
        marginLeft: 0.5,
    },
};

/* ---------- label-on-top wrapper ---------- */

const Field = ({ label, htmlFor, required, error, sx, children }) => (
    <Box sx={sx}>
        <Typography
            component="label"
            htmlFor={htmlFor}
            sx={{
                display: "block",
                mb: 0.75,
                fontSize: 14,
                fontWeight: 600,
                color: error ? ERROR : "#3B2A2F",
            }}
        >
            {label}
            {required && (
                <Box component="span" sx={{ color: ERROR, ml: 0.5 }} aria-hidden>
                    *
                </Box>
            )}
        </Typography>
        {children}
    </Box>
);

const span = (sm, md) => ({
    gridColumn: {
        xs: "auto",
        sm: `span ${sm}`,
        md: `span ${md}`,
    },
    minWidth: 0,
});

/* ---------- date helpers (dd-mm-yyyy <-> yyyy-mm-dd) ---------- */

const toInputDate = (d) => {
    if (!d) return "";
    const [dd, mm, yyyy] = d.split("-");
    return yyyy && mm && dd ? `${yyyy}-${mm}-${dd}` : "";
};

const toDisplayDate = (d) => {
    if (!d) return "";
    const [yyyy, mm, dd] = d.split("-");
    return yyyy && mm && dd ? `${dd}-${mm}-${yyyy}` : "";
};

const emptyForm = {
    donorName: "",
    locality: "",
    mobile: "",
    amount: "",
    paymentMode: "",
    raisedBy: "",
    date: "",
    year: "",
};

const DonationDialogForm = ({ open, donation, onClose, onSave, onDelete }) => {
    const [form, setForm] = useState(emptyForm);
    const [touched, setTouched] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);

    // Load the selected donation whenever the dialog opens
    useEffect(() => {
        if (open && donation) {
            setForm({
                donorName: donation.donorName ?? "",
                locality: donation.locality ?? "",
                mobile: donation.mobile ?? "",
                amount: String(donation.amount ?? ""),
                paymentMode: donation.paymentMode ?? "",
                raisedBy: donation.raisedBy ?? "",
                date: toInputDate(donation.date),
                year: String(donation.year ?? ""),
            });
            setTouched({});
            setSubmitted(false);
            setConfirmDelete(false);
        }
    }, [open, donation]);

    const setField = (name) => (e) =>
        setForm((f) => ({ ...f, [name]: e.target.value }));

    const markTouched = (name) => () =>
        setTouched((t) => ({ ...t, [name]: true }));

    const errors = {
        donorName: !form.donorName.trim() ? "Enter the donor name" : "",
        mobile: !/^\d{10}$/.test(form.mobile)
            ? "Enter a valid 10 digit mobile number"
            : "",
        amount: !(Number(form.amount) > 0)
            ? "Enter an amount greater than 0"
            : "",
        paymentMode: !form.paymentMode ? "Select the payment mode" : "",
        raisedBy: !form.raisedBy.trim() ? "Enter who raised the donation" : "",
        date: !form.date ? "Select the date" : "",
        year: !form.year ? "Select the year" : "",
    };

    const show = (name) => (submitted || touched[name]) && Boolean(errors[name]);
    const helper = (name) => (show(name) ? errors[name] : " ");

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);

        if (Object.values(errors).some(Boolean)) return;

        onSave({
            ...donation,
            donorName: form.donorName.trim(),
            locality: form.locality.trim(),
            mobile: form.mobile,
            amount: Number(form.amount),
            paymentMode: form.paymentMode,
            raisedBy: form.raisedBy.trim(),
            date: toDisplayDate(form.date),
            year: form.year,
        });
    };

    const handleDelete = () => {
        onDelete(donation);
        setConfirmDelete(false);
    };

    // If an older record has a year outside the list, keep it selectable
    const yearOptions =
        !form.year || YEARS.includes(form.year) ? YEARS : [form.year, ...YEARS];

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="md"
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    border: `1px solid ${BORDER}`,
                    boxShadow: "0 8px 28px rgba(104, 28, 50, 0.12)",
                    overflow: "hidden",
                },
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    px: { xs: 2.5, sm: 4 },
                    py: { xs: 2, sm: 2.5 },
                    borderBottom: `1px solid ${BORDER}`,
                    borderLeft: `5px solid ${BRAND}`,
                    backgroundColor: SURFACE,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                }}
            >
                <Box>
                    <Typography
                        variant="h6"
                        component="h2"
                        sx={{ fontWeight: 700, color: BRAND, lineHeight: 1.3 }}
                    >
                        Edit Donation / நன்கொடைப் பதிவு திருத்தம்
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#6B5A5F", mt: 0.25 }}>
                        Update the donation details below.
                    </Typography>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <IconButton
                        onClick={() => setConfirmDelete(true)}
                        aria-label="Delete donation"
                        sx={{ color: ERROR }}
                    >
                        {/* <DeleteOutlineIcon /> */}
                    </IconButton>
                    <IconButton
                        onClick={onClose}
                        aria-label="Close"
                        sx={{ color: "#6B5A5F" }}
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>
            </Box>

            {/* Delete confirmation */}
            {confirmDelete && (
                <Box
                    sx={{
                        px: { xs: 2.5, sm: 4 },
                        py: 1.5,
                        backgroundColor: "#FDECEA",
                        borderBottom: `1px solid ${BORDER}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 1.5,
                    }}
                >
                    <Typography variant="body2" sx={{ color: ERROR, fontWeight: 600 }}>
                        Delete this donation? This action cannot be undone.
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                            size="small"
                            variant="outlined"
                            onClick={() => setConfirmDelete(false)}
                            sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                borderRadius: 2,
                                borderColor: BRAND,
                                color: BRAND,
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            size="small"
                            variant="contained"
                            disableElevation
                            onClick={handleDelete}
                            sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                borderRadius: 2,
                                backgroundColor: ERROR,
                                "&:hover": { backgroundColor: "#8C1D18" },
                            }}
                        >
                            Yes, Delete
                        </Button>
                    </Box>
                </Box>
            )}

            {/* Form */}
            <Box
                component="form"
                onSubmit={handleSubmit}
                noValidate
                sx={{ p: { xs: 2.5, sm: 4 } }}
            >
                <Box
                    sx={{
                        display: "grid",
                        columnGap: { xs: 2, md: 3 },
                        rowGap: 0.5,
                        gridTemplateColumns: {
                            xs: "1fr",
                            sm: "repeat(2, minmax(0, 1fr))",
                            md: "repeat(6, minmax(0, 1fr))",
                        },
                    }}
                >
                    {/* Donor Name */}
                    <Field
                        label="Donor Name / நன்கொடையாளர் பெயர்"
                        htmlFor="donorName"
                        required
                        error={show("donorName")}
                        sx={span(1, 3)}
                    >
                        <TextField
                            id="donorName"
                            fullWidth
                            placeholder="Enter donor name"
                            value={form.donorName}
                            onChange={setField("donorName")}
                            onBlur={markTouched("donorName")}
                            error={show("donorName")}
                            helperText={helper("donorName")}
                            sx={inputSx}
                        />  
                    </Field>

                    {/* Locality */}
                    <Field label="Locality / வசிப்பிடம்" required htmlFor="locality" sx={span(1, 3)}>
                        <TextField
                            id="locality"
                            fullWidth
                            
                            placeholder="Enter locality"
                            value={form.locality}
                            onChange={setField("locality")}
                            helperText="locality"
                            sx={inputSx} 
                            onBlur={markTouched("locality")}
                            error={show("locality")}
                        />
                    </Field>

                    {/* Mobile */}
                    <Field
                        label="Mobile / தொலைபேசி எண்"
                        htmlFor="mobile"
                        required
                        error={show("mobile")}
                        sx={span(1, 2)}
                    >
                        <TextField
                            id="mobile"
                            fullWidth
                            placeholder="10 digit mobile number"
                            value={form.mobile}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    mobile: e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 10),
                                }))
                            }
                            onBlur={markTouched("mobile")}
                            error={show("mobile")}
                            helperText={helper("mobile")}
                            inputProps={{ inputMode: "numeric" }}
                            sx={inputSx}
                        />
                    </Field>

                    {/* Amount */}
                    <Field
                        label="Amount / தொகை"
                        htmlFor="amount"
                        required
                        error={show("amount")}
                        sx={span(1, 2)}
                    >
                        <TextField
                            id="amount"
                            fullWidth
                            placeholder="0"
                            value={form.amount}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    amount: e.target.value.replace(/[^\d.]/g, ""),
                                }))
                            }
                            onBlur={markTouched("amount")}
                            error={show("amount")}
                            helperText={helper("amount")}
                            inputProps={{ inputMode: "decimal" }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">₹</InputAdornment>
                                ),
                            }}
                            sx={inputSx}
                        />
                    </Field>

                    {/* Payment Mode */}
                    <Field
                        label="Payment Mode / கட்டண முறை"
                        htmlFor="paymentMode"
                        required
                        error={show("paymentMode")}
                        sx={span(1, 2)}
                    >
                        <TextField
                            id="paymentMode"
                            select
                            fullWidth
                            value={form.paymentMode}
                            onChange={setField("paymentMode")}
                            onBlur={markTouched("paymentMode")}
                            error={show("paymentMode")}
                            helperText={helper("paymentMode")}
                            sx={inputSx}
                        >
                            {PAYMENT_MODES.map((m) => (
                                <MenuItem key={m} value={m}>
                                    {m}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Field>

                    {/* Raised By */}
                    <Field
                        label="Collected by / வசூலித்தவர்"
                        htmlFor="raisedBy"
                        required
                        error={show("raisedBy")}
                        sx={span(1, 2)}
                    >
                        <TextField
                            id="raisedBy"
                            fullWidth
                            placeholder="Enter name of the person"
                            value={form.raisedBy}
                            onChange={setField("raisedBy")}
                            onBlur={markTouched("raisedBy")}
                            error={show("raisedBy")}
                            helperText={helper("raisedBy")}
                            sx={inputSx}
                        />
                    </Field>

                    {/* Date */}
                    <Field
                        label="Date / தேதி"
                        htmlFor="date"
                        required
                        error={show("date")}
                        sx={span(1, 2)}
                    >
                        <TextField
                            id="date"
                            type="date"
                            fullWidth
                            value={form.date}
                            onChange={setField("date")}
                            onBlur={markTouched("date")}
                            error={show("date")}
                            helperText={helper("date")}
                            sx={inputSx}
                        />
                    </Field>

                    {/* Year */}
                    <Field
                        label="Year / ஆண்டு"
                        htmlFor="year"
                        required
                        error={show("year")}
                        sx={span(1, 2)}
                    >
                        <Autocomplete
                            id="year"
                            options={yearOptions}
                            value={form.year || null}
                            onChange={(_, value) =>
                                setForm((f) => ({ ...f, year: value ?? "" }))
                            }
                            onBlur={markTouched("year")}
                            autoHighlight
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    placeholder="Select year"
                                    error={show("year")}
                                    helperText={helper("year")}
                                />
                            )}
                            sx={inputSx}
                        />
                    </Field>
                </Box>

                {/* Actions */}
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: { xs: "column-reverse", sm: "row" },
                        justifyContent: { sm: "flex-end" },
                        gap: 1.5,
                        mt: 3,
                        pt: 3,
                        borderTop: `1px solid ${BORDER}`,
                    }}
                >
                    <Button
                        variant="outlined"
                        onClick={onClose}
                        sx={{
                            minWidth: 140,
                            height: 48,
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                            borderColor: BRAND,
                            color: BRAND,
                            "&:hover": {
                                borderColor: BRAND_DARK,
                                backgroundColor: "#FDF5F7",
                            },
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disableElevation
                        sx={{
                            minWidth: 160,
                            height: 48,
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                            backgroundColor: BRAND,
                            "&:hover": { backgroundColor: BRAND_DARK },
                        }}
                    >
                        Update Donation
                    </Button>
                </Box>
            </Box>
        </Dialog>
    );
};

export default DonationDialogForm;