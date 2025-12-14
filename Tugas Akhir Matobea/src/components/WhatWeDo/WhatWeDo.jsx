'use client'

import React from 'react';
import './WhatWeDo.css';
import { features } from "@/src/utils/data";
import Image from 'next/image';
import {motion} from 'framer-motion' 
import { containerVariants, desVariants, tagVariants, titleVariants } from '@/src/utils/animation';
const WhatWeDo = () => {
    return (
        <div className="wwd-wrapper">
            <div className="container">
                <div className="wwd-container">

                    {/* headnya ini */}
                    <div className="wwd-head">
                        <motion.span
                        initial="offscreen"
                        whileInView={"onscreen"}
                        variants={tagVariants}
                        className="tag">Our Natural Creations</motion.span>
                        <motion.span
                        initial="offscreen"
                        whileInView={"onscreen"}
                        variants={titleVariants}
                        className="title">
                            {""}
                            Fresh Creations from Matoa and Sugarcane</motion.span>
                        <motion.span
                        initial="offscreen"
                        whileInView={"onscreen"}
                        variants={desVariants}
                        className="des">We transform fresh matoa and sugarcane into premium, naturally sweet products crafted with care and innovation.</motion.span>
                    </div>

                    {/* skrng buat box */}
                    <div className="wwd-blocks">

                        {/* first box ini */}
                        <div className="wwd-block">
                            <motion.span 
                            variants={titleVariants}
                            initial="offscreen"
                            whileInView={"onscreen"}
                            className="sec-title">Advantages</motion.span>

                            <motion.span 
                            variants={desVariants}
                            initial="offscreen"
                            whileInView={"onscreen"}
                            className="text">We focus on quality and sustainability.</motion.span>

                            <div className="block-features">
                                {
                                    features.slice(0, 3).map((feature, i)=> (
                                        <motion.div 
                                        initial="offscreen"
                                        whileInView="onscreen"
                                        variants={containerVariants((i+1)*0.1)}
                                        className="block-feature" key={i}>
                                            <Image src={feature.icon} alt="feature" width={60} height={60}/>
                                            <span>{feature.title}</span>
                                        </motion.div>
                                    ))
                                }
                            </div>
                        </div>

                        {/* sec box nya ini */}
                        <div className="wwd-block">
                            <motion.span 
                            variants={titleVariants}
                            initial="offscreen"
                            whileInView={"onscreen"}
                            className="sec-title">Benefits</motion.span>

                            <motion.span 
                            variants={desVariants}
                            initial="offscreen"
                            whileInView={"onscreen"}
                            className="text">Delicious and healthy benefits for everyone.</motion.span>

                            <div className="block-features">
                                {
                                    features.slice(3, 6).map((feature, i)=> (
                                        <motion.div
                                        initial="offscreen"
                                        whileInView="onscreen"
                                        variants={containerVariants((i+1)*0.1)}
                                        className="block-feature" key={i}>
                                            <Image src={feature.icon} alt="feature" width={60} height={60}/>
                                            <span>{feature.title}</span>
                                        </motion.div>
                                    ))
                                }
                            </div>
                        </div>
                    </div>


                    {/* box belakang */}
                    <motion.div
                    initial="offscreen"
                    whileInView="onscreen"
                    variants={containerVariants(0.3)}
                    className="wwd-support">

                        {/* left side yukk */}
                        <div>
                            <span className="sec-title">MatoBea’s Commitment</span>
                            <span className="des">Delivering Indonesia’s natural flavors with <br />trusted quality.</span>
                        </div>

                        {/* ini right side yaww */}
                        <span className="text">We blend tradition, innovation, and natural freshness to bring the best of Indonesia’s flavors to everyone.</span>
                    </motion.div>
                </div>
            </div>
        </div>
    )
}

export default WhatWeDo