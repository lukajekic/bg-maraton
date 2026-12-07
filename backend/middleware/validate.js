function validate(schema, source = "body") {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);
        if (!result.success) {
            const fields = {};
            for (const issue of result.error.issues) {
                const key = issue.path.join(".") || "_";
                if (!fields[key]) fields[key] = issue.message;
            }
            return res.status(400).json({
                error: "Proverite unete podatke.",
                fields
            });
        }
        req.validated = result.data;
        next();
    };
}

module.exports = validate;
