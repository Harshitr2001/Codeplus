const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

const loadScript = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error('The payment window could not be loaded'));
    };
    document.body.append(script);
  });

/** Resolves with the signed payment, or null when the user closes the window. */
export const openRazorpay = async ({ key, subscriptionId, user }) => {
  await loadScript();
  return new Promise(resolve => {
    const checkout = new window.Razorpay({
      key,
      name: 'Codeplus',
      description: 'Get access to all premium content',
      subscription_id: subscriptionId,
      prefill: { name: user.name, email: user.email },
      theme: { color: '#90cdf4' },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    });
    checkout.open();
  });
};
