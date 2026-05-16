const { Pdf } = require("../model/pdfSchema");

//  ----------------Start New Test Session-----------------

const startTest = async (req, res) => {
  try {
    const { pdf_id } = req.body;

    const pdf = await Pdf.findById(pdf_id);
    if (!pdf) {
      return res.status(404).json({ success: false, message: "PDF topilmadi" });
    }

    if (pdf.questions.length < 30) {
      return res.status(400).json({
        success: false,
        message: `PDF-da savollar yetarli emas (Kamida 30 ta kerak). Hozirda: ${pdf.questions.length} ta`,
      });
    }

    // Savollarni aralashtirish va 30 tasini olish
    const shuffled = pdf.questions.sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, 30);

    return res.status(200).json({
      success: true,
      message: "30 ta random savol tayyor",
      total_time: "90 minutes",
      question_time: "3 minutes",
      data: selectedQuestions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Ichki server xatoligi",
    });
  }
};

module.exports = {
  startTest,
};
