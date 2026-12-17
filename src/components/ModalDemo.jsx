
import { useState } from "react";
import Modal from "./Modal";

function ModalDemo() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      style={{
        background: "white",
        padding: "20px",
        marginTop: "20px",
        borderRadius: "12px",
      }}
    >
      <h2>Portal Modal Demo</h2>

      <button onClick={() => setIsOpen(true)}>
        Open Modal
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      >
        <h2>Order Details</h2>
        <p>This modal is rendered using a React Portal.</p>
      </Modal>
    </section>
  );
}

export default ModalDemo;
