import "./loading.scss";

const SpinnerStyles = {
    default: { width: "50px", height: "50px" },
    login:   { width: "40px", height: "40px" },
};

export default function LoadingSpinner({ type = "default", color = "black" }) {
    const style = SpinnerStyles[type] ?? SpinnerStyles.default;

    return (
        <div
            className={`load-spin-${type}`}
            style={{
                borderTopColor: color,
                width: style.width,
                height: style.height,
            }}
        />
    );
}