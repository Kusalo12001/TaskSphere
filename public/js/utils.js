// export function toast(msg,type='success'){
//   const d=document.createElement('div');
//   d.className='toast '+type; d.textContent=msg;
//   document.body.appendChild(d);
//   setTimeout(()=>d.remove(),3000);
//}

export function toast(message, type = "info") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.style.position = "fixed";
    container.style.bottom = "24px";
    container.style.right = "24px";
    container.style.zIndex = "9999";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.gap = "10px";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.textContent = message;
  toast.style.padding = "12px 24px";
  toast.style.borderRadius = "6px";
  toast.style.background =
    type === "success" ? "#4caf50" : type === "error" ? "#d32f2f" : "#333";
  toast.style.color = "#fff";
  toast.style.boxShadow = "0 2px 8px #0002";
  toast.style.fontSize = "1rem";
  toast.style.opacity = "0.95";
  toast.style.transition = "opacity 0.3s";

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 400);
  }, 2500);
}
