const createRequest = async (options) => {
  const response = await fetch(options.url, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
    },
    body: options.body ? JSON.stringify(options.body) : null,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Ошибка запроса");
  }

  return await response.json();
};

export default createRequest;