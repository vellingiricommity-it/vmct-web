import { useEffect, useState } from "react";
import {
    Box,
    Button,
    Dialog,
    IconButton,
    InputAdornment,
    MenuItem,
    TextField,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
// import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";

const BRAND = "#681C32";
const BRAND_DARK = "#521426";
const BORDER = "#E8D9C8";
const SURFACE = "#FFFCF8";
const ERROR = "#B3261E";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const YEARS = ["2027", "2026", "2025", "2024"];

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
    // 16px prevents iOS Safari from zooming in when an input is focused
    "& .MuiInputBase-input": { fontSize: 16 },
    "& .MuiFormHelperText-root": { marginLeft: 0.5 },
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

const formatFileSize = (bytes) =>
    bytes ? `${(bytes / (1024 * 1024)).toFixed(2)} MB` : "";

// Rows only store dd-mm-yyyy, so fall back to the year from the date
const getYear = (expense) => {
    if (expense?.year) return String(expense.year);
    const parts = expense?.date?.split("-");
    return parts?.length === 3 ? parts[2] : "";
};

const emptyForm = {
    expenseType: "",
    description: "",
    amount: "",
    paidTo: "",
    paymentMadeBy: "",
    year: "",
};

const ExpenseDialogForm = ({ open, expense, onClose, onSave, onDelete }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    const [form, setForm] = useState(emptyForm);
    const [bill, setBill] = useState(null);
    const [fileError, setFileError] = useState("");
    const [touched, setTouched] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);

    // Load the selected expense whenever the dialog opens
    useEffect(() => {
        if (open && expense) {
            setForm({
                expenseType: expense.expenseType ?? "",
                description: expense.description ?? "",
                amount: String(expense.amount ?? ""),
                paidTo: expense.paidTo ?? "",
                paymentMadeBy: expense.paymentMadeBy ?? "",
                year: getYear(expense),
            });
            setBill(expense.bill ?? null);
            setFileError("");
            setTouched({});
            setSubmitted(false);
            setConfirmDelete(false);
        }
    }, [open, expense]);

    const setField = (name) => (e) =>
        setForm((f) => ({ ...f, [name]: e.target.value }));

    const markTouched = (name) => () =>
        setTouched((t) => ({ ...t, [name]: true }));

    const errors = {
        expenseType: !form.expenseType.trim() ? "Enter the expense type" : "",
        amount: !(Number(form.amount) > 0)
            ? "Enter an amount greater than 0"
            : "",
        paymentMadeBy: !form.paymentMadeBy.trim()
            ? "Enter who made the payment"
            : "",
        year: !form.year ? "Select the year" : "",
    };

    const show = (name) => (submitted || touched[name]) && Boolean(errors[name]);
    const helper = (name) => (show(name) ? errors[name] : " ");

    // Make sure an existing year outside the list still shows in the dropdown
    const yearOptions =
        form.year && !YEARS.includes(form.year)
            ? [form.year, ...YEARS]
            : YEARS;

    /* ---------- bill upload ---------- */

    const handleBillUpload = (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        setFileError("");
        if (!ALLOWED_TYPES.includes(file.type)) {
            setFileError("Only PDF, JPG, JPEG and PNG files are allowed.");
            return;
        }
        if (file.size > MAX_FILE_SIZE) {
            setFileError("File size must not exceed 5 MB.");
            return;
        }
        setBill(file);
    };

    const handleRemoveBill = () => {
        setBill(null);
        setFileError("");
    };

    /* ---------- submit / delete ---------- */

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);

        if (Object.values(errors).some(Boolean) || fileError) return;

        onSave({
            ...expense, // keeps slNo and date untouched
            expenseType: form.expenseType.trim(),
            description: form.description.trim(),
            amount: Number(form.amount),
            paidTo: form.paidTo.trim(),
            paymentMadeBy: form.paymentMadeBy.trim(),
            year: form.year,
            bill,
        });
    };

    const handleDelete = () => {
        onDelete(expense);
        setConfirmDelete(false);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="md"
            fullScreen={isMobile}
            PaperProps={{
                sx: {
                    borderRadius: { xs: 0, sm: 3 },
                    border: { sm: `1px solid ${BORDER}` },
                    boxShadow: "0 8px 28px rgba(104, 28, 50, 0.12)",
                    overflow: "hidden",
                },
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    flexShrink: 0,
                    px: { xs: 2, sm: 4 },
                    py: { xs: 1.5, sm: 2.5 },
                    borderBottom: `1px solid ${BORDER}`,
                    borderLeft: `5px solid ${BRAND}`,
                    backgroundColor: SURFACE,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant="h6"
                        component="h2"
                        sx={{ fontWeight: 700, color: BRAND, lineHeight: 1.3 }}
                    >
                        Edit Expense
                    </Typography>
                    <Typography
                        variant="body2"
                        sx={{ color: "#6B5A5F", mt: 0.25 }}
                        noWrap
                    >
                        {expense?.slNo ? `${expense.slNo} · ` : ""}
                        Update the expense details below.
                    </Typography>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                    <IconButton
                        onClick={() => setConfirmDelete(true)}
                        aria-label="Delete expense"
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
                        flexShrink: 0,
                        px: { xs: 2, sm: 4 },
                        py: 1.5,
                        backgroundColor: "#FDECEA",
                        borderBottom: `1px solid ${BORDER}`,
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        alignItems: { xs: "stretch", sm: "center" },
                        justifyContent: "space-between",
                        gap: 1.5,
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{ color: ERROR, fontWeight: 600 }}
                    >
                        Delete this expense? This action cannot be undone.
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                            variant="outlined"
                            onClick={() => setConfirmDelete(false)}
                            sx={{
                                flex: { xs: 1, sm: "none" },
                                minHeight: 40,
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
                            variant="contained"
                            disableElevation
                            onClick={handleDelete}
                            sx={{
                                flex: { xs: 1, sm: "none" },
                                minHeight: 40,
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
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                    minHeight: 0,
                }}
            >
                {/* Scrollable fields */}
                <Box
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        overflowY: "auto",
                        p: { xs: 2, sm: 4 },
                    }}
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
                        {/* Expense Type */}
                        <Field
                            label="Expense Type / செலவு வகை"
                            htmlFor="expenseType"
                            required
                            error={show("expenseType")}
                            sx={span(1, 3)}
                        >
                            <TextField
                                id="expenseType"
                                fullWidth
                                placeholder="e.g. Travel, Food, Transport"
                                value={form.expenseType}
                                onChange={setField("expenseType")}
                                onBlur={markTouched("expenseType")}
                                error={show("expenseType")}
                                helperText={helper("expenseType")}
                                sx={inputSx}
                            />
                        </Field>

                        {/* Amount */}
                        <Field
                            label="Amount / செலவுத் தொகை"
                            htmlFor="amount"
                            required
                            error={show("amount")}
                            sx={span(1, 3)}
                        >
                            <TextField
                                id="amount"
                                fullWidth
                                placeholder="0"
                                value={form.amount}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        amount: e.target.value.replace(
                                            /[^\d.]/g,
                                            ""
                                        ),
                                    }))
                                }
                                onBlur={markTouched("amount")}
                                error={show("amount")}
                                helperText={helper("amount")}
                                inputProps={{ inputMode: "decimal" }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            ₹
                                        </InputAdornment>
                                    ),
                                }}
                                sx={inputSx}
                            />
                        </Field>

                        {/* Year */}
                        <Field
                            label="Year / ஆண்டு"
                            htmlFor="year"
                            required
                            error={show("year")}
                            sx={span(1, 3)}
                        >
                            <TextField
                                id="year"
                                select
                                fullWidth
                                value={form.year}
                                onChange={setField("year")}
                                onBlur={markTouched("year")}
                                error={show("year")}
                                helperText={helper("year")}
                                sx={inputSx}
                            >
                                {yearOptions.map((y) => (
                                    <MenuItem key={y} value={y}>
                                        {y}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Field>

                        {/* Payment Made By */}
                        <Field
                            label="Payment Made By / கட்டணம் செலுத்தியவர்"
                            htmlFor="paymentMadeBy"
                            required
                            error={show("paymentMadeBy")}
                            sx={span(1, 3)}
                        >
                            <TextField
                                id="paymentMadeBy"
                                fullWidth
                                placeholder="Enter name of the person"
                                value={form.paymentMadeBy}
                                onChange={setField("paymentMadeBy")}
                                onBlur={markTouched("paymentMadeBy")}
                                error={show("paymentMadeBy")}
                                helperText={helper("paymentMadeBy")}
                                sx={inputSx}
                            />
                        </Field>

                        {/* Description */}
                        <Field
                            label="Expense Description / செலவின் விவரம்"
                            htmlFor="description"
                            sx={span(1, 3)}
                        >
                            <TextField
                                id="description"
                                fullWidth
                                placeholder="Enter expense description"
                                value={form.description}
                                onChange={setField("description")}
                                helperText=" "
                                sx={inputSx}
                            />
                        </Field>

                        {/* Paid To */}
                        <Field label="Paid To / பணம் பெற்றவர்" htmlFor="paidTo" sx={span(1, 3)}>
                            <TextField
                                id="paidTo"
                                fullWidth
                                placeholder="Enter recipient name"
                                value={form.paidTo}
                                onChange={setField("paidTo")}
                                helperText=" "
                                sx={inputSx}
                            />
                        </Field>

                        {/* Bill Upload */}
                        <Field label="Upload Bill / பில் பதிவேற்றம்" sx={span(2, 6)}>
                            <Box
                                sx={{
                                    border: `1px dashed ${
                                        fileError ? ERROR : BORDER
                                    }`,
                                    borderRadius: 2,
                                    backgroundColor: SURFACE,
                                    p: 2,
                                }}
                            >
                                {!bill ? (
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: { xs: "stretch", sm: "center" },
                                            flexDirection: { xs: "column", sm: "row" },
                                            gap: 1.5,
                                        }}
                                    >
                                        <Button
                                            component="label"
                                            variant="outlined"
                                            startIcon={<CloudUploadOutlinedIcon />}
                                            sx={{
                                                height: 44,
                                                borderRadius: 2,
                                                textTransform: "none",
                                                fontWeight: 600,
                                                color: BRAND,
                                                borderColor: BRAND,
                                                "&:hover": {
                                                    borderColor: BRAND_DARK,
                                                    backgroundColor: "#FDF5F7",
                                                },
                                            }}
                                        >
                                            Choose Bill
                                            <input
                                                type="file"
                                                hidden
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                onChange={handleBillUpload}
                                            />
                                        </Button>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ textAlign: { xs: "center", sm: "left" } }}
                                        >
                                            PDF, JPG, JPEG or PNG (Max 5 MB)
                                        </Typography>
                                    </Box>
                                ) : (
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: 1,
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 1.5,
                                                minWidth: 0,
                                            }}
                                        >
                                            <InsertDriveFileOutlinedIcon
                                                sx={{ color: BRAND, fontSize: 32 }}
                                            />
                                            <Box sx={{ minWidth: 0 }}>
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={600}
                                                    noWrap
                                                >
                                                    {bill.name}
                                                </Typography>
                                                {bill.size ? (
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                    >
                                                        {formatFileSize(bill.size)}
                                                    </Typography>
                                                ) : null}
                                            </Box>
                                        </Box>

                                        <IconButton
                                            onClick={handleRemoveBill}
                                            aria-label="Remove uploaded bill"
                                            sx={{ color: ERROR }}
                                        >
                                            {/* <DeleteOutlineIcon /> */}
                                        </IconButton>
                                    </Box>
                                )}
                            </Box>

                            <Typography
                                variant="caption"
                                sx={{
                                    display: "block",
                                    minHeight: 20,
                                    mt: 0.5,
                                    ml: 0.5,
                                    color: fileError ? ERROR : "text.secondary",
                                }}
                            >
                                {fileError ||
                                    "Optional: Attach the expense bill or receipt."}
                            </Typography>
                        </Field>
                    </Box>
                </Box>

                {/* Actions (always visible, even on small screens) */}
                <Box
                    sx={{
                        flexShrink: 0,
                        display: "flex",
                        flexDirection: { xs: "column-reverse", sm: "row" },
                        justifyContent: { sm: "flex-end" },
                        gap: 1.5,
                        px: { xs: 2, sm: 4 },
                        py: { xs: 1.5, sm: 2.5 },
                        borderTop: `1px solid ${BORDER}`,
                        backgroundColor: "#FFFFFF",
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
                        Update Expense
                    </Button>
                </Box>
            </Box>
        </Dialog>
    );
};

export default ExpenseDialogForm;