function StatusBadge({ status }) {
    const styles = {
        pending: "bg-[#FFF6DF] text-[#946400]",
        approved: "bg-[#E7F7F1] text-[#087E69]",
        rejected: "bg-[#FFF0F0] text-[#B63849]",
        returned: "bg-[#F0ECFF] text-[#654BCF]"
    };
    const safeStatus = String(status || "unknown").toLowerCase();

    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${styles[safeStatus] || "bg-brand-50 text-ink-600"}`}>
            {safeStatus}
        </span>
    );
}

export default StatusBadge;
