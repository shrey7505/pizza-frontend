function Input({ type = "text", placeholder, onChange }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      onChange={onChange}
      className="w-full p-3 border rounded-lg mb-3"
    />
  );
}

export default Input;
