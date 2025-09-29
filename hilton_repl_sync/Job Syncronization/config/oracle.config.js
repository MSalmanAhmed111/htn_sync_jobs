module.exports = {
  driver: "oracle",
  config: {
    user: "odos_test",
    password: "odos_test",
    connectString: "hpl",
    pool: true,

    options: {
      // options to set on `oracledb`
      maxRows: 1000,
    },
  },
};
