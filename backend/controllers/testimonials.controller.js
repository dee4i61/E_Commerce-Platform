const TestimonialModel = require("../models/testimonials.model")

exports.createTestimonial = async (req, res) => {
    try {
        const { name, designation, message, rating } = req.body

        if (!name || !designation || !message || !rating) {
            return res.status(400).json({ message: "All fields are required" })
        }

        const testimonials = await TestimonialModel.create({
            name, designation, message, rating
        })

        await testimonials.save();

        res.status(200).json({ message: "Testimonial Added Successfully", testimonials })

    } catch (error) {
        console.error("Testimonial error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

exports.getTestimonial = async (req, res) => {
    try {
        const testimonials = await TestimonialModel.find();

        if (!testimonials) {
            return res.status(400).json({ message: "Not Found" })
        }

        res.status(200).json({ message: "Successfully Fetched All Testimonials", testimonials })



    } catch (error) {
        console.error("Testimonial error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

exports.getTestimonialByid = async (req, res) => {
    try {
        const { id } = req.params;
        const testimonials = await TestimonialModel.findById(id);

        if (!testimonials) {
            return res.status(400).json({ message: "Testimonial Not Found" })
        }

        res.status(200).json({
            message: "Successfully fetched testimonials", testimonials
        })

    } catch (error) {
        console.error("Testimonial error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

exports.deleteTestimonialByid = async (req, res) => {
    try {
        const { id } = req.params;
        const testimonials = await TestimonialModel.findByIdAndDelete(id);

        if (!testimonials) {
            return res.status(400).json({ message: "Testimonial Not Deleted" })
        }

        res.status(200).json({ message: "Successfully Deleted"})

    } catch (error) {
        console.error("Testimonial error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

exports.updateTestimonialByid = async (req, res) => {
    try {
        const { id } = req.params;
        const testimonials = await TestimonialModel.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true,
        });


        if (!testimonials) {
            return res.status(400).json({ message: "Testimonial Not Updated" })
        }

        res.status(200).json({ message: "Successfully Updated", testimonials })

    } catch (error) {
        console.error("Testimonial error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}