const { webcrypto } = require("crypto");

const generateSecureCode = async () => {
  const randomArray = new Uint32Array(1);
  webcrypto.getRandomValues(randomArray);

  const code = (randomArray[0] % 900000) + 100000;

  return code.toString();
};

module.exports = generateSecureCode;
