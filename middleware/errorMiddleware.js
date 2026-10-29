const notFound = (req, res) => {
    res.status(404).json({
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
};

const errorHandler = (error, req, res, next) => {
    console.error(error);
    if (error.code === 11000) {
        return res.status(409).json({
            message: "Record already exists"
        });
    }
    return res.status(500).json({
        message: "Internal server error"
    });
};
module.exports = { notFound, errorHandler };
