import React from 'react'
import './OurDiff.css'
import { ourDiffFeatures } from '@/src/utils/data';
import Image from "next/image";
import {motion} from 'framer-motion'
import { containerVariants, tagVariants, titleVariants, desVariants } from '@/src/utils/animation';
const OurDiff = () => {
    return (
        <div className="od-wrapper">
            <div className="container">
                <div className="od-container">

                    {/* ini head  */}
                    <div className="od-head">
                        <motion.span 
                        variants={tagVariants}
                        initial="offscreen"
                        whileInView={"onscreen"}
                        className="tag">Featured Products</motion.span>
                        <motion.span 
                        variants={titleVariants}
                        initial="offscreen"
                        whileInView={"onscreen"}
                        className="title">MatoBea Selections</motion.span>
                        <motion.span 
                        variants={desVariants}
                        initial="offscreen"
                        whileInView={"onscreen"}
                        className="text">
                        {" "}    
                        A special collection combining matoa, sugarcane, and seasonal tropical fruits.
                        Handcrafted in small batches for the best flavor and freshness.</motion.span>
                    </div>

                    {/* feature */}
                    <div className="od-features">
                        {
                            ourDiffFeatures.map((feature, i)=> (
                                <motion.div
                                 key={i}
                                 variants={containerVariants((i + 1) * 0.1)}
                                 initial="offscreen"
                                 whileInView={"onscreen"}
                                 className="od-feature">

                                    <Image src={feature.icon} alt="feature" width={128} height={128}/>

                                    <span className="sec-title">{feature.title}</span>
                                    <span className="text">{feature.des}</span>
                                </motion.div>
                            ))
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}
export default OurDiff