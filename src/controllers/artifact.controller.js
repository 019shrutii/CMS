// const Artifact=require("../models/artifact.model");
// exports.createArtifact=async(req,res)=>{
//     try{
//         const userId = req.user?.userId || req.user?._id || req.user;
//         const artifact=await Artifact.create({
//             ...req.body,
//             createdBy: userId,
//         });
//         res.json(artifact);
//     }catch(err){
//         console.error(err);
//         if(err.name === 'ValidationError') return res.status(400).json({message: err.message});
//         res.status(500).json({message: 'Failed to create artifact'});
//     }
// };
// exports.getArtifacts=async(req,res)=>{
//     const artifacts=await Artifact.find().populate("createdBy","name email");
//     res.json(artifacts);
// };


// const Artifact = require("../models/artifact.model");

// exports.createArtifact = async (req, res) => {
//   try {
//     if (!req.user || !req.user._id) {
//       return res.status(401).json({ message: "Unauthorized" });
//     }

//     const artifact = await Artifact.create({
//       ...req.body,
//       createdBy: req.user._id, // 👈 ONLY THIS
//     });

//     res.status(201).json(artifact);
//   } catch (err) {
//     console.error(err);

//     if (err.name === "ValidationError") {
//       return res.status(400).json({ message: err.message });
//     }

//     res.status(500).json({ message: "Failed to create artifact" });
//   }
// };

// exports.getArtifacts = async (req, res) => {
//   const artifacts = await Artifact.find().populate(
//     "createdBy",
//     "name email"
//   );
//   res.json(artifacts);
// };


const Artifact = require("../models/artifact.model");

exports.createArtifact = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const artifact = await Artifact.create({
      ...req.body,
      createdBy: req.user._id
    });

    res.status(201).json(artifact);
  } catch (err) {
    console.error(err);
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Failed to create artifact" });
  }
};

exports.getArtifacts = async (req, res) => {
  const artifacts = await Artifact.find().populate("createdBy", "email");
  res.json(artifacts);
};

exports.toggleLike = async (req, res) => {
  try {
    const artifact = await Artifact.findById(req.params.id);

    if (!artifact) {
      return res.status(404).json({ message: "Artifact not found" });
    }

    const userId = req.user._id.toString();

    const alreadyLiked = artifact.likes.some(
      (id) => id.toString() === userId
    );

    if (alreadyLiked) {
      artifact.likes = artifact.likes.filter(
        (id) => id.toString() !== userId
      );
    } else {
      artifact.likes.push(userId);
    }

    await artifact.save();

    res.json({
      message: alreadyLiked ? "Unliked" : "Liked",
      totalLikes: artifact.likes.length,
    });

  } catch (err) {
    console.error("LIKE ERROR:", err); // 🔥 add this
    res.status(500).json({ message: "Failed to toggle like" });
  }
};


exports.getLikes = async (req, res) => {
  try {
    const artifact = await Artifact.findById(req.params.id).populate("likes", "email");
    if (!artifact) {
      return res.status(404).json({ message: "Artifact not found" });
    }
    res.json(artifact.likes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to get likes" });
  }
};




